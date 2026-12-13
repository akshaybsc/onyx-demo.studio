import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';

const CATEGORIES = ['All', 'Process', 'Brewing', 'Origin'];

export default function JournalPage() {
  const [posts, setPosts] = useState([]);
  const [category, setCategory] = useState('All');
  const [activePost, setActivePost] = useState(null);

  useEffect(() => {
    const query = category === 'All' ? '' : `?category=${encodeURIComponent(category)}`;
    fetch(`/api/journal${query}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setPosts(data);
          setActivePost((prev) => data.find((p) => p.slug === prev?.slug) || data[0] || null);
        }
      });
  }, [category]);

  return (
    <main className="page-shell">
      <div className="section-counter" style={{ marginBottom: 10 }}>JOURNAL</div>
      <h1 className="display-heading" style={{ maxWidth: 720 }}>
        FIELD NOTES, WATER CHEMISTRY & ROAST LOGS.
      </h1>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 26 }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`pill-btn pill-btn-sm ${category === cat ? '' : 'pill-btn-outline'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="split-layout-3">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {posts.map((post) => {
            const isSelected = activePost?.slug === post.slug;
            return (
              <button
                key={post.id}
                type="button"
                onClick={() => setActivePost(post)}
                className="editorial-card"
                style={{
                  textAlign: 'left',
                  borderColor: isSelected ? 'var(--ink-primary)' : 'rgba(26,22,20,0.08)',
                  background: isSelected ? '#FFFFFF' : 'rgba(255,255,255,0.68)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--caramel)' }}>
                  <span>{post.category.toUpperCase()}</span>
                  <span>{post.read_time}</span>
                </div>
                <h2 style={{ fontSize: '1.14rem', fontWeight: 600, margin: '10px 0 8px', lineHeight: 1.35 }}>
                  {post.title}
                </h2>
                <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', margin: 0, lineHeight: 1.55 }}>
                  {post.excerpt}
                </p>
                <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', fontWeight: 600 }}>
                  Read Dispatch <ArrowRight size={14} />
                </div>
              </button>
            );
          })}
        </div>

        {activePost && (
          <article className="editorial-card" style={{ padding: 'clamp(24px, 4vw, 44px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--caramel)' }}>
              <BookOpen size={14} /> {activePost.category.toUpperCase()} · {activePost.published_at} · {activePost.read_time}
            </div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2rem, 3.2vw, 2.8rem)', fontWeight: 400, margin: '14px 0 8px', lineHeight: 1.12 }}>
              {activePost.title}
            </h2>
            <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', marginBottom: 26 }}>
              By {activePost.author}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {activePost.content.map((para, idx) => (
                <p key={idx} style={{ margin: 0, fontSize: '1.02rem', lineHeight: 1.75, color: 'var(--ink-primary)' }}>
                  {para}
                </p>
              ))}
            </div>
          </article>
        )}
      </div>
    </main>
  );
}
