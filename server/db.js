import { DatabaseSync } from 'node:sqlite';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultDbPath = process.env.VERCEL
  ? path.join(os.tmpdir(), 'onyx.db')
  : path.join(__dirname, 'onyx.db');

export function createDatabase(dbPath = defaultDbPath) {
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      origin_country TEXT NOT NULL,
      region TEXT NOT NULL,
      altitude TEXT NOT NULL,
      varietal TEXT NOT NULL,
      process_method TEXT NOT NULL,
      roast_level TEXT NOT NULL,
      tasting_notes TEXT NOT NULL,
      price_cents INTEGER NOT NULL,
      weight_grams INTEGER NOT NULL,
      bag_color TEXT NOT NULL,
      bag_hex TEXT NOT NULL,
      badge TEXT NOT NULL,
      description TEXT NOT NULL,
      brew_ratio TEXT NOT NULL,
      brew_temp_c INTEGER NOT NULL,
      brew_dose_g INTEGER NOT NULL,
      stock_qty INTEGER NOT NULL DEFAULT 50,
      featured_order INTEGER DEFAULT NULL
    );

    CREATE TABLE IF NOT EXISTS origins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      country TEXT NOT NULL,
      region TEXT NOT NULL,
      producer TEXT NOT NULL,
      elevation TEXT NOT NULL,
      harvest_window TEXT NOT NULL,
      varietals TEXT NOT NULL,
      cup_profile TEXT NOT NULL,
      story TEXT NOT NULL,
      coordinates TEXT NOT NULL,
      accent_hex TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS brew_guides (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      method TEXT NOT NULL,
      title TEXT NOT NULL,
      ratio TEXT NOT NULL,
      temp_c INTEGER NOT NULL,
      dose_g INTEGER NOT NULL,
      water_g INTEGER NOT NULL,
      grind_size TEXT NOT NULL,
      total_time TEXT NOT NULL,
      summary TEXT NOT NULL,
      steps TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS journal_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      read_time TEXT NOT NULL,
      published_at TEXT NOT NULL,
      author TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      content TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      shipping_address TEXT NOT NULL,
      city TEXT NOT NULL,
      postal_code TEXT NOT NULL,
      country TEXT NOT NULL,
      notes TEXT DEFAULT '',
      subtotal_cents INTEGER NOT NULL,
      shipping_cents INTEGER NOT NULL,
      total_cents INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'confirmed',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      grind_option TEXT NOT NULL,
      weight_grams INTEGER NOT NULL,
      unit_price_cents INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id)
    );

    CREATE TABLE IF NOT EXISTS subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  seedIfEmpty(db);
  return db;
}

function seedIfEmpty(db) {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM products').get();
  if (count > 0) return;

  const insertProduct = db.prepare(`
    INSERT INTO products (
      slug, name, subtitle, origin_country, region, altitude, varietal,
      process_method, roast_level, tasting_notes, price_cents, weight_grams,
      bag_color, bag_hex, badge, description, brew_ratio, brew_temp_c,
      brew_dose_g, stock_qty, featured_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const products = [
    [
      'ethiopia-yirgacheffe',
      'Ethiopia Yirgacheffe',
      'Gedeb Halo Beriti · Washed Heirloom',
      'Ethiopia',
      'Gedeb, Yirgacheffe',
      '2,100m',
      'Indigenous Heirloom',
      'Washed',
      'Light',
      JSON.stringify(['Bergamot', 'White Peach', 'Jasmine Honey']),
      2200,
      250,
      'tan',
      '#C8AE8C',
      'Roasted This Week · Lot 01',
      'High-elevation washed heirloom from Gedeb smallholders. Bright, floral aromatics open into silky stone fruit sweetness and a crisp tea-like finish.',
      '1:16',
      93,
      200,
      45,
      1,
    ],
    [
      'onyx-house-blend',
      'Onyx House Blend',
      'Huila & Sidama · Balanced Signature',
      'Colombia & Ethiopia',
      'Huila / Sidama',
      '1,800m',
      'Caturra & Heirloom',
      'Washed & Honey',
      'Medium',
      JSON.stringify(['Dark Cacao', 'Toasted Hazelnut', 'Warm Caramel']),
      1900,
      250,
      'espresso',
      '#2B1E17',
      'Roasted This Week · Lot 02',
      'Engineered for effortless espresso crema and velvety milk integration. Rich dark chocolate sweetness anchored by caramelized hazelnut depth.',
      '1:2',
      93,
      18,
      60,
      2,
    ],
    [
      'colombia-pink-bourbon',
      'Colombia Pink Bourbon',
      'Finca El Paraíso · Huila Micro-Lot',
      'Colombia',
      'San Agustín, Huila',
      '1,850m',
      'Pink Bourbon',
      'Anaerobic Washed',
      'Light-Medium',
      JSON.stringify(['Pink Grapefruit', 'Cane Sugar', 'Hibiscus']),
      2400,
      250,
      'sage',
      '#8D9E8A',
      'Roasted This Week · Lot 03',
      'A rare Pink Bourbon lot fermented in sealed ceramic tanks for 36 hours before spring-water washing. Vibrant citrus acidity meets raw cane sweetness.',
      '1:16',
      93,
      200,
      32,
      3,
    ],
    [
      'kenya-nyeri-aa',
      'Kenya Nyeri AA',
      'Kagumo Factory · Double Washed',
      'Kenya',
      'Nyeri County',
      '1,920m',
      'SL28 & SL34',
      'Washed',
      'Light',
      JSON.stringify(['Blackcurrant', 'Blood Orange', 'Molasses']),
      2500,
      250,
      'tan',
      '#B89C78',
      'Single Estate Reserve',
      'Classic Kenyan SL28/SL34 clarity grown in mineral-rich volcanic red soils along the slopes of Mount Kenya.',
      '1:16',
      94,
      200,
      28,
      null,
    ],
    [
      'guatemala-antigua',
      'Guatemala Antigua',
      'Finca Medina · Volcanic Bourbon',
      'Guatemala',
      'Sacatepéquez, Antigua',
      '1,650m',
      'Red Bourbon',
      'Natural',
      'Medium',
      JSON.stringify(['Roasted Almond', 'Milk Chocolate', 'Dried Fig']),
      2000,
      250,
      'espresso',
      '#3A281E',
      'Pantry Classic',
      'Sun-dried on raised clay patios beneath Volcán de Agua, delivering round sweetness and cocoa-nib structure.',
      '1:15',
      92,
      200,
      40,
      null,
    ],
    [
      'colombia-sugarcane-decaf',
      'Cauca EA Decaf',
      'Inzá Growers · Ethyl Acetate Process',
      'Colombia',
      'Inzá, Cauca',
      '1,750m',
      'Castillo & Caturra',
      'EA Decaf',
      'Medium',
      JSON.stringify(['Panela', 'Baked Apple', 'Sweet Almond']),
      2100,
      250,
      'sage',
      '#7E8F7B',
      'Evening Pour',
      'Naturally decaffeinated using fermented Colombian sugar cane ethyl acetate, preserving full orchard-fruit sweetness without bitterness.',
      '1:16',
      92,
      200,
      35,
      null,
    ],
  ];

  for (const p of products) {
    insertProduct.run(...p);
  }

  const insertOrigin = db.prepare(`
    INSERT INTO origins (
      slug, country, region, producer, elevation, harvest_window,
      varietals, cup_profile, story, coordinates, accent_hex
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const origins = [
    [
      'gedeb-ethiopia',
      'Ethiopia',
      'Gedeb, Yirgacheffe',
      'Halo Beriti Washing Station (340 Smallholders)',
      '2,050m – 2,200m',
      'November – January',
      'Indigenous Ethiopian Heirloom',
      'Bergamot blossom, white stone fruit, honeyed clarity',
      'In the highlands of Gedeb, ripe red cherries are hand-sorted at dawn, pulped cleanly, and fermented under cool mountain water for 48 hours before drying for 14 days on raised bamboo beds.',
      '5.9103° N, 38.2347° E',
      '#C8AE8C',
    ],
    [
      'huila-colombia',
      'Colombia',
      'San Agustín, Huila',
      'Finca El Paraíso · Familia Rojas',
      '1,820m – 1,900m',
      'April – June / Oct – Dec',
      'Pink Bourbon & Caturra',
      'Pink grapefruit, hibiscus tea, silky cane sugar',
      'Nestled on steep Andean ridges cooled by evening canyon winds, the Rojas family cultivates low-density Pink Bourbon lots picked exclusively at 22° Brix ripeness.',
      '1.8806° N, 76.2672° W',
      '#8D9E8A',
    ],
    [
      'nyeri-kenya',
      'Kenya',
      'Nyeri County',
      'Kagumo Cooperative',
      '1,850m – 1,980m',
      'November – December',
      'SL28, SL34',
      'Blackcurrant, blood orange zest, structured sweetness',
      'Cultivated in iron-rich volcanic loam at the foot of Mount Kenya, cherries undergo Kenya’s signature double-fermentation soak for unmistakable crystalline acidity.',
      '0.4197° S, 36.9476° E',
      '#9B6B43',
    ],
    [
      'antigua-guatemala',
      'Guatemala',
      'Sacatepéquez, Antigua',
      'Finca Medina Estate',
      '1,550m – 1,700m',
      'January – March',
      'Red Bourbon',
      'Dark cacao, toasted almond, caramelized fig',
      'Shaded under gravilea canopies in pumice-rich volcanic soil, Antigua lots mature slowly and roast into deeply comforting, syrupy espresso anchors.',
      '14.5586° N, 90.7295° W',
      '#3A281E',
    ],
  ];

  for (const o of origins) {
    insertOrigin.run(...o);
  }

  const insertGuide = db.prepare(`
    INSERT INTO brew_guides (
      slug, method, title, ratio, temp_c, dose_g, water_g,
      grind_size, total_time, summary, steps
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const guides = [
    [
      'pour-over-v60',
      'Ceramic Pour-Over',
      'Slow Is Smooth · Signature Pour-Over',
      '1:16',
      93,
      12.5,
      200,
      'Medium-Fine (650 µm)',
      '2:45',
      'Calibrated for our ribbed ceramic dripper with wood collar and glass carafe. Produces a clean, sweet 200g cup with vibrant aromatics.',
      JSON.stringify([
        { time: '0:00', water: '35g', action: 'Bloom gently in concentric spirals to saturate all 12.5g grounds.' },
        { time: '0:40', water: '110g', action: 'Steady center-out spiral pour maintaining an even slurry bed.' },
        { time: '1:25', water: '200g', action: 'Final slow pulse pour at 93°C; swirl carafe once drawdown completes at 2:45.' },
      ]),
    ],
    [
      'espresso-rosetta',
      'Espresso & Milk',
      'Make Time Taste Better · Velvet Latte',
      '1:2',
      93,
      18,
      36,
      'Fine Espresso (240 µm)',
      '0:29',
      'Dialed for Onyx House Blend: syrupy 36g double ristretto-leaning shot paired with 150ml micro-foamed milk at 60°C for crisp rosetta art.',
      JSON.stringify([
        { time: '0:00', water: '9 bar', action: 'Distribute 18g freshly ground beans evenly and tamp at 15kg pressure.' },
        { time: '0:06', water: 'First drops', action: 'Rich tiger-striped espresso begins flowing like warm honey.' },
        { time: '0:29', water: '36g yield', action: 'Stop shot at 29 seconds; pour steamed milk from 4cm height, then drop close to etch the rosetta.' },
      ]),
    ],
    [
      'batch-carafe',
      'Glass Server',
      'Morning Table · Two-Cup Carafe',
      '1:16',
      93,
      25,
      400,
      'Medium (750 µm)',
      '3:30',
      'Double-batch pour-over recipe tailored for sharing Ethiopia Yirgacheffe or Colombia Pink Bourbon across two stoneware mugs.',
      JSON.stringify([
        { time: '0:00', water: '60g', action: 'Bloom for 45 seconds to release CO2 from freshly roasted beans.' },
        { time: '0:45', water: '240g', action: 'Continuous circular pour keeping water level steady below the collar.' },
        { time: '1:45', water: '400g', action: 'Finish pour smoothly and allow a gentle flat-bed drawdown by 3:30.' },
      ]),
    ],
  ];

  for (const g of guides) {
    insertGuide.run(...g);
  }

  const insertPost = db.prepare(`
    INSERT INTO journal_posts (
      slug, title, category, read_time, published_at, author, excerpt, content
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const posts = [
    [
      'particle-distribution-and-clarity',
      'Ground to the Second: Why Particle Uniformity Defines Sweetness',
      'Process',
      '4 min read',
      '2026-11-18',
      'Elena Vance · Head Roaster',
      'How single-dose burr geometry and static control transform bitter astringency into crystalline sweetness.',
      JSON.stringify([
        'Every cup begins at the moment whole roasted beans fracture into thousands of aromatic surfaces. When particle sizes vary wildly, microscopic fines over-extract into dry bitterness while boulders remain sour and hollow.',
        'At Onyx, every single-origin lot is rest-stabilized for 72 hours after roasting before being paired with flat-burr particle curves calibrated to the second.',
        'When grinding into our glass dosing hoppers, aim for uniform matte granules that resemble damp sea salt for pour-over, or fine powdered cocoa for espresso.',
      ]),
    ],
    [
      'slow-pour-water-chemistry',
      'Slow Is Smooth: Thermal Stability at 93°C',
      'Brewing',
      '5 min read',
      '2026-11-04',
      'Marcus Thorne · Quality Director',
      'Exploring why 93°C soft-mineral water and patient laminar pouring unlock delicate floral aromatics.',
      JSON.stringify([
        'Water comprises over 98% of a filter coffee, yet it is the most overlooked variable in home brewing. Too much carbonate buffers away sparkling citrus notes; too little leaves the cup thin and metallic.',
        'Holding kettle temperature at 93°C and pouring at a calm 4 grams per second lets the ribbed ceramic dripper maintain convective lift without agitating bitter fines into the filter walls.',
        'Follow our 1:16 signature ratio—12.5g coffee to 200g water—for effortless repeatability every morning.',
      ]),
    ],
    [
      'pink-bourbon-huila-harvest',
      'Field Notes from San Agustín: The 2026 Pink Bourbon Harvest',
      'Origin',
      '6 min read',
      '2026-10-21',
      'Sofía Méndez · Green Buyer',
      'Inside Familia Rojas’s high-altitude terrace plots in Huila and their 36-hour ceramic-tank fermentation.',
      JSON.stringify([
        'Pink Bourbon is notoriously shy in yield yet extraordinary in the cup—combining the silky body of Red Bourbon with the electric citrus lift of Yellow Bourbon.',
        'During our October cupping trip to San Agustín, Lot 03 stood apart immediately: vivid pink grapefruit acidity balanced by raw panela sweetness and zero fermentative harshness.',
        'We roasted this micro-lot light-medium on our drum roaster to preserve every aromatic ester.',
      ]),
    ],
  ];

  for (const post of posts) {
    insertPost.run(...post);
  }
}
