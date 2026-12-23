// src/pages/ArticleEditor.jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

export default function ArticleEditor() {
  const { session } = useAuth()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)
  const [error, setError] = useState(null)

  function slugify(str) {
    return str.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  }

  async function saveDraft(publish = false) {
    setMessage(null)
    setError(null)
    if (!title.trim() || !body.trim()) {
      setError('Add a title and a body first.')
      return
    }
    setSaving(true)
    const { error } = await supabase.from('articles').insert({
      title: title.trim(),
      slug: slugify(title),
      body,
      published: publish,
      author_id: session.user.id,
    })
    setSaving(false)
    if (error) {
      // Most common cause: a title that slugifies to one already in use.
      setError(
        error.code === '23505'
          ? 'An article with this title already exists. Change the title and try again.'
          : error.message
      )
      return
    }
    setTitle('')
    setBody('')
    setMessage(publish ? 'Published.' : 'Draft saved.')
  }

  return (
    <div style={{ padding: 24, color: '#e8ebf2', maxWidth: 640 }}>
      <Link to="/articles" style={{ fontSize: 13, color: '#9aa4b8' }}>← All articles</Link>
      <h1 style={{ fontFamily: "'Barlow Condensed', sans-serif", textTransform: 'uppercase' }}>New article</h1>
      <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} style={{ width: '100%', marginBottom: 8 }} />
      <textarea placeholder="Body" value={body} onChange={(e) => setBody(e.target.value)} rows={12} style={{ width: '100%' }} />
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <button disabled={saving} onClick={() => saveDraft(false)}>Save draft</button>
        <button disabled={saving} onClick={() => saveDraft(true)}>Publish</button>
      </div>
      {message && <p style={{ color: '#2dd4bf' }}>{message}</p>}
      {error && <p role="alert" style={{ color: '#ff5c5c' }}>{error}</p>}
    </div>
  )
}
