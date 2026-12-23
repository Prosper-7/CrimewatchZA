// src/pages/ArticleList.jsx
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ArticleList() {
  const { profile } = useAuth()
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const isModerator = ['moderator', 'admin'].includes(profile?.role)

  useEffect(() => {
    supabase
      .from('articles')
      .select('id, title, slug, cover_image_url, created_at')
      .eq('published', true)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(error.message)
        setArticles(data || [])
        setLoading(false)
      })
  }, [])

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 24, color: '#e8ebf2' }}>
      <Link to="/" style={{ fontSize: 13, color: '#9aa4b8' }}>← Back to the map</Link>
      <h1 style={{ fontFamily: "'Barlow Condensed', sans-serif", textTransform: 'uppercase' }}>
        True crime
      </h1>

      {isModerator && (
        <p><Link to="/articles/new">+ Write an article</Link></p>
      )}

      {loading && <p>Loading…</p>}
      {error && <p role="alert">Couldn't load articles: {error}</p>}
      {!loading && !error && articles.length === 0 && <p>No published articles yet.</p>}

      <ul style={{ padding: 0, listStyle: 'none' }}>
        {articles.map((a) => (
          <li key={a.id} style={{ borderBottom: '1px solid #2a3550', padding: '12px 0' }}>
            <Link to={`/articles/${a.slug}`}>{a.title}</Link>
            <div style={{ fontSize: 12, color: '#9aa4b8' }}>
              {new Date(a.created_at).toLocaleDateString('en-ZA')}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
