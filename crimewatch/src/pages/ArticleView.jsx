// src/pages/ArticleView.jsx
// Reader page for a single article. ArticleList links to /articles/:slug,
// which had no route before, so clicking a title showed a blank page.
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

export default function ArticleView() {
  const { slug } = useParams()
  const [article, setArticle] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    // RLS only returns published articles to the public (and drafts to
    // their author / moderators), so no extra filter is needed here.
    supabase
      .from('articles')
      .select('title, body, cover_image_url, published, created_at')
      .eq('slug', slug)
      .maybeSingle()
      .then(({ data }) => {
        setArticle(data)
        setLoading(false)
      })
  }, [slug])

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 24, color: '#e8ebf2' }}>
      <Link to="/articles" style={{ fontSize: 13, color: '#9aa4b8' }}>← All articles</Link>

      {loading && <p>Loading…</p>}
      {!loading && !article && <p>Article not found.</p>}

      {article && (
        <>
          <h1 style={{ fontFamily: "'Barlow Condensed', sans-serif", textTransform: 'uppercase' }}>
            {article.title}
          </h1>
          <p style={{ fontSize: 12, color: '#9aa4b8' }}>
            {new Date(article.created_at).toLocaleDateString('en-ZA')}
            {!article.published && ' · Draft (only you and moderators can see this)'}
          </p>
          {article.cover_image_url && (
            <img src={article.cover_image_url} alt="" style={{ width: '100%', borderRadius: 6, marginBottom: 16 }} />
          )}
          <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>{article.body}</div>
        </>
      )}
    </div>
  )
}
