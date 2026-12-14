import { useState, type FormEvent } from 'react'
import './App.css'

type Quiz = { id: number; title: string }
type Media = { id: number; originalName: string }

async function api(path: string, init?: RequestInit) {
  const res = await fetch(`/api${path}`, { credentials: 'include', ...init })
  const body = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok) throw new Error(formatError(body) || `Erreur ${res.status}`)
  return body
}

// L'API renvoie soit { message }, soit un tableau d'erreurs class-validator
function formatError(body: unknown): string {
  if (!body) return ''
  if (Array.isArray(body)) {
    return body
      .map((e) => (e.constraints ? Object.values(e.constraints).join(', ') : e.message))
      .join(' / ')
  }
  return (body as { message?: string }).message ?? ''
}

function App() {
  const [email, setEmail] = useState(() => localStorage.getItem('email'))

  async function signout() {
    await api('/users/tokens', { method: 'DELETE' })
    localStorage.removeItem('email')
    setEmail(null)
  }

  return (
    <main>
      <header>
        <h1>Quiz</h1>
        {email && (
          <span>
            {email} <button onClick={signout}>Déconnexion</button>
          </span>
        )}
      </header>
      {email ? (
        <>
          <QuizSection />
          <MediaSection />
        </>
      ) : (
        <AuthForm
          onSignedIn={(e) => {
            localStorage.setItem('email', e)
            setEmail(e)
          }}
        />
      )}
    </main>
  )
}

function AuthForm({ onSignedIn }: { onSignedIn: (email: string) => void }) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    const init = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }
    try {
      if (mode === 'signup') await api('/users', init)
      await api('/users/tokens', init)
      onSignedIn(email)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <section>
      <h2>{mode === 'signin' ? 'Connexion' : 'Inscription'}</h2>
      <form onSubmit={submit}>
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit">{mode === 'signin' ? 'Se connecter' : "S'inscrire"}</button>
      </form>
      {error && <p className="error">{error}</p>}
      <button className="link" onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}>
        {mode === 'signin' ? 'Pas de compte ? Inscription' : 'Déjà un compte ? Connexion'}
      </button>
    </section>
  )
}

function QuizSection() {
  const [title, setTitle] = useState('')
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [error, setError] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    try {
      const quiz: Quiz = await api('/quizzes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      })
      setQuizzes([...quizzes, quiz])
      setTitle('')
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <section>
      <h2>Créer un quiz</h2>
      <form onSubmit={submit}>
        <input placeholder="Titre (5 caractères min.)" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <button type="submit">Créer</button>
      </form>
      {error && <p className="error">{error}</p>}
      {quizzes.length > 0 && (
        <ul>
          {quizzes.map((q) => (
            <li key={q.id}>#{q.id} — {q.title}</li>
          ))}
        </ul>
      )}
    </section>
  )
}

function MediaSection() {
  const [file, setFile] = useState<File | null>(null)
  const [medias, setMedias] = useState<Media[]>([])
  const [error, setError] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!file) return
    setError('')
    const data = new FormData()
    data.append('image', file)
    try {
      const media: Media = await api('/medias', { method: 'POST', body: data })
      setMedias([...medias, media])
      setFile(null)
      ;(e.target as HTMLFormElement).reset()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  async function remove(id: number) {
    try {
      await api(`/medias/${id}`, { method: 'DELETE' })
      setMedias(medias.filter((m) => m.id !== id))
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <section>
      <h2>Images</h2>
      <form onSubmit={submit}>
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required />
        <button type="submit">Envoyer</button>
      </form>
      {error && <p className="error">{error}</p>}
      <div className="medias">
        {medias.map((m) => (
          <figure key={m.id}>
            <img src={`/api/medias/${m.id}?width=200&height=200&fit=cover`} alt="" />
            <button onClick={() => remove(m.id)}>Supprimer</button>
          </figure>
        ))}
      </div>
    </section>
  )
}

export default App
