import { useState } from 'react'
import { signIn, signUp } from '../lib/db'

export default function Auth() {
  const [mode, setMode]     = useState('login')
  const [email, setEmail]   = useState('')
  const [pw, setPw]         = useState('')
  const [error, setError]   = useState('')
  const [info, setInfo]     = useState('')
  const [busy, setBusy]     = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError(''); setInfo(''); setBusy(true)
    try {
      if (mode === 'login') {
        const { error } = await signIn(email, pw)
        if (error) throw error
      } else {
        const { error } = await signUp(email, pw)
        if (error) throw error
        setInfo('Compte créé ! Vérifie ta boîte mail pour confirmer.')
      }
    } catch (e) {
      setError(e.message)
    } finally { setBusy(false) }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-blue-900 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">💰</div>
          <h1 className="text-2xl font-bold text-white">Tracker Finances</h1>
          <p className="text-slate-400 text-sm mt-1">Tes finances, centralisées.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-6">
          <div className="flex rounded-lg bg-gray-100 p-1 mb-6">
            {['login','signup'].map(m => (
              <button key={m} onClick={() => setMode(m)}
                className={`flex-1 py-1.5 rounded-md text-sm font-medium transition-all ${
                  mode === m ? 'bg-white shadow text-gray-800' : 'text-gray-500'}`}>
                {m === 'login' ? 'Connexion' : 'Inscription'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" value={email}
                onChange={e => setEmail(e.target.value)} required autoFocus />
            </div>
            <div>
              <label className="label">Mot de passe</label>
              <input className="input" type="password" value={pw}
                onChange={e => setPw(e.target.value)} required minLength={6} />
            </div>
            {error && <p className="text-red-600 text-xs bg-red-50 p-2 rounded-lg">{error}</p>}
            {info  && <p className="text-green-700 text-xs bg-green-50 p-2 rounded-lg">{info}</p>}
            <button className="btn-primary w-full justify-center py-2.5" disabled={busy}>
              {busy ? 'Chargement…' : mode === 'login' ? 'Connexion' : 'Créer le compte'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
