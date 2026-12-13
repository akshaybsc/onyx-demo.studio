import express from 'express';

export function createApiRouter(db) {
  const router = express.Router();

  router.get('/health', (_req, res) => {
    const row = db.prepare('SELECT COUNT(*) AS products FROM products').get();
    res.json({ status: 'ok', products: row.products, timestamp: new Date().toISOString() });
  });

  router.get('/products', (req, res) => {
    const { q, roast, process: proc, featured } = req.query;
    const clauses = [];
    const params = [];

    if (featured === 'true') {
      clauses.push('featured_order IS NOT NULL');
    }
    if (roast && roast !== 'All') {
      clauses.push('LOWER(roast_level) = LOWER(?)');
      params.push(String(roast));
    }
    if (proc && proc !== 'All') {
      clauses.push('LOWER(process_method) LIKE LOWER(?)');
      params.push(`%${String(proc)}%`);
    }
    if (q && String(q).trim()) {
      const term = `%${String(q).trim()}%`;
      clauses.push('(LOWER(name) LIKE LOWER(?) OR LOWER(origin_country) LIKE LOWER(?) OR LOWER(tasting_notes) LIKE LOWER(?) OR LOWER(subtitle) LIKE LOWER(?))');
      params.push(term, term, term, term);
    }

    const whereSql = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const orderSql = featured === 'true'
      ? 'ORDER BY featured_order ASC'
      : 'ORDER BY COALESCE(featured_order, 999) ASC, id ASC';

    const rows = db.prepare(`SELECT * FROM products ${whereSql} ${orderSql}`).all(...params);
    res.json(rows.map(parseProduct));
  });

  router.get('/products/:slug', (req, res) => {
    const row = db.prepare('SELECT * FROM products WHERE slug = ?').get(req.params.slug);
    if (!row) return res.status(404).json({ error: 'Roast not found.' });
    res.json(parseProduct(row));
  });

  router.get('/origins', (_req, res) => {
    const rows = db.prepare('SELECT * FROM origins ORDER BY id ASC').all();
    res.json(rows);
  });

  router.get('/brew-guides', (_req, res) => {
    const rows = db.prepare('SELECT * FROM brew_guides ORDER BY id ASC').all();
    res.json(
      rows.map((row) => ({
        ...row,
        steps: JSON.parse(row.steps),
      }))
    );
  });

  router.get('/journal', (req, res) => {
    const { category } = req.query;
    const rows =
      category && category !== 'All'
        ? db.prepare('SELECT * FROM journal_posts WHERE LOWER(category) = LOWER(?) ORDER BY published_at DESC').all(String(category))
        : db.prepare('SELECT * FROM journal_posts ORDER BY published_at DESC').all();

    res.json(
      rows.map((row) => ({
        ...row,
        content: JSON.parse(row.content),
      }))
    );
  });

  router.get('/journal/:slug', (req, res) => {
    const row = db.prepare('SELECT * FROM journal_posts WHERE slug = ?').get(req.params.slug);
    if (!row) return res.status(404).json({ error: 'Journal entry not found.' });
    res.json({ ...row, content: JSON.parse(row.content) });
  });

  router.post('/orders', (req, res) => {
    const {
      customerName,
      customerEmail,
      shippingAddress,
      city,
      postalCode,
      country,
      notes = '',
      items,
    } = req.body || {};

    if (!isNonEmptyString(customerName, 2, 120)) {
      return res.status(400).json({ error: 'Please enter your full name.' });
    }
    if (!isValidEmail(customerEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!isNonEmptyString(shippingAddress, 4, 200)) {
      return res.status(400).json({ error: 'Please enter a valid street address.' });
    }
    if (!isNonEmptyString(city, 2, 100) || !isNonEmptyString(postalCode, 2, 30) || !isNonEmptyString(country, 2, 100)) {
      return res.status(400).json({ error: 'Please complete city, postal code, and country.' });
    }
    if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
      return res.status(400).json({ error: 'Your cart must contain at least one coffee.' });
    }

    const allowedGrinds = new Set(['Whole Bean', 'Pour-Over', 'Espresso', 'French Press']);
    const selectProduct = db.prepare('SELECT id, name, price_cents, weight_grams, stock_qty FROM products WHERE slug = ?');
    const resolvedItems = [];

    for (const item of items) {
      const qty = Number(item?.quantity);
      if (!item?.slug || !Number.isInteger(qty) || qty < 1 || qty > 20) {
        return res.status(400).json({ error: 'Invalid item quantity in cart.' });
      }
      const grind = allowedGrinds.has(item.grind) ? item.grind : 'Whole Bean';
      const product = selectProduct.get(String(item.slug));
      if (!product) {
        return res.status(400).json({ error: `Unknown product: ${String(item.slug)}` });
      }
      if (product.stock_qty < qty) {
        return res.status(409).json({ error: `${product.name} only has ${product.stock_qty} bags remaining.` });
      }
      resolvedItems.push({
        productId: product.id,
        productName: product.name,
        grind,
        weightGrams: product.weight_grams,
        unitPriceCents: product.price_cents,
        quantity: qty,
      });
    }

    const subtotalCents = resolvedItems.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0);
    const shippingCents = subtotalCents >= 5000 ? 0 : 600;
    const totalCents = subtotalCents + shippingCents;
    const orderNumber = `ONX-${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      db.exec('BEGIN IMMEDIATE');
      const orderResult = db
        .prepare(`
          INSERT INTO orders (
            order_number, customer_name, customer_email, shipping_address,
            city, postal_code, country, notes, subtotal_cents, shipping_cents, total_cents
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `)
        .run(
          orderNumber,
          customerName.trim(),
          customerEmail.trim().toLowerCase(),
          shippingAddress.trim(),
          city.trim(),
          postalCode.trim(),
          country.trim(),
          String(notes || '').slice(0, 500).trim(),
          subtotalCents,
          shippingCents,
          totalCents
        );

      const orderId = Number(orderResult.lastInsertRowid);
      const insertItem = db.prepare(`
        INSERT INTO order_items (
          order_id, product_id, product_name, grind_option,
          weight_grams, unit_price_cents, quantity
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      const decrementStock = db.prepare('UPDATE products SET stock_qty = stock_qty - ? WHERE id = ?');

      for (const item of resolvedItems) {
        insertItem.run(
          orderId,
          item.productId,
          item.productName,
          item.grind,
          item.weightGrams,
          item.unitPriceCents,
          item.quantity
        );
        decrementStock.run(item.quantity, item.productId);
      }
      db.exec('COMMIT');

      res.status(201).json({
        orderNumber,
        status: 'confirmed',
        subtotalCents,
        shippingCents,
        totalCents,
        items: resolvedItems,
      });
    } catch (err) {
      db.exec('ROLLBACK');
      console.error('Order creation failed:', err);
      res.status(500).json({ error: 'Unable to process your order right now.' });
    }
  });

  router.get('/orders/:orderNumber', (req, res) => {
    const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(req.params.orderNumber);
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
    res.json({ ...order, items });
  });

  router.post('/newsletter', (req, res) => {
    const email = req.body?.email;
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const existing = db.prepare('SELECT id FROM subscribers WHERE email = ?').get(cleanEmail);
    if (existing) {
      return res.json({ status: 'already_subscribed', message: 'You are already subscribed to weekly roast drops.' });
    }
    db.prepare('INSERT INTO subscribers (email) VALUES (?)').run(cleanEmail);
    res.status(201).json({ status: 'subscribed', message: 'Welcome to Onyx. Weekly roast notes will arrive every Tuesday.' });
  });

  return router;
}

function parseProduct(row) {
  return {
    ...row,
    tasting_notes: JSON.parse(row.tasting_notes),
  };
}

function isNonEmptyString(val, min, max) {
  if (typeof val !== 'string') return false;
  const len = val.trim().length;
  return len >= min && len <= max;
}

function isValidEmail(val) {
  if (typeof val !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim()) && val.trim().length <= 160;
}
