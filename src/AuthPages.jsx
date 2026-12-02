import { useState } from 'react'
import { login } from './services/api'
import './AuthPages.css'

async function registerAccount({ name, email, password }) {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  })

  if (!response.ok) {
    const data = await response.json().catch(() => null)
    throw new Error(data?.error || `Registrering mislykkedes (HTTP ${response.status}).`)
  }
}

export default function AuthPages({ page, onSignedIn, onBack }) {
  const [email, setEmail] = useState('')
  const [notice, setNotice] = useState('')
  const [failure, setFailure] = useState(null)
  const [busy, setBusy] = useState(false)
  const isRegister = page === 'register'

  function goTo(nextPage) {
    setFailure(null)
    setNotice('')
    window.location.hash = nextPage === 'register' ? '/registrer' : '/login'
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const form = new FormData(event.currentTarget)
    const cleanEmail = email.trim()
    const password = form.get('password')
    setFailure(null)

    let name

    if (isRegister) {
      const firstName = form.get('firstName').trim()
      const lastName = form.get('lastName').trim()

      if (!firstName || !lastName) {
        setFailure({ page, message: 'Skriv både fornavn og efternavn.' })
        return
      }

      if (password !== form.get('confirmPassword')) {
        setFailure({ page, message: 'De to adgangskoder skal være ens.' })
        return
      }

      name = `${firstName} ${lastName}`
    }

    setBusy(true)

    try {
      if (isRegister) {
        await registerAccount({ name, email: cleanEmail, password })
        setEmail(cleanEmail)
        setNotice('Din konto er oprettet. Du kan nu logge ind.')
        window.location.hash = '/login'
      } else {
        const token = await login(cleanEmail, password)
        onSignedIn(token)
      }
    } catch (error) {
      setFailure({ page, message: error.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="travel-dashboard auth-page">
      <section className="travel-card auth-card" aria-labelledby="auth-title">
        <h1 id="auth-title">{isRegister ? 'Opret en konto' : 'Log ind'}</h1>

        {!isRegister && notice && <p role="status">{notice}</p>}

        <form key={page} onSubmit={handleSubmit}>
          {isRegister && (
            <div className="travel-fields">
              <label>
                Fornavn
                <input name="firstName" autoComplete="given-name" required />
              </label>
              <label>
                Efternavn
                <input name="lastName" autoComplete="family-name" required />
              </label>
            </div>
          )}

          <label>
            E-mail
            <input
              name="email"
              type="email"
              autoComplete={isRegister ? 'email' : 'username'}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label>
            Adgangskode
            <input
              name="password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              minLength={isRegister ? 8 : undefined}
              aria-describedby={isRegister ? 'password-hint' : undefined}
              required
            />
          </label>

          {isRegister && (
            <>
              <p id="password-hint">Brug mindst 8 tegn.</p>
              <label>
                Gentag adgangskode
                <input
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                />
              </label>
            </>
          )}

          {failure?.page === page && (
            <p className="travel-error" role="alert">{failure.message}</p>
          )}

          <div className="travel-actions">
            <button type="submit" disabled={busy}>
              {isRegister ? 'Registrér' : 'Log ind'}
            </button>
            <button
              className="secondary"
              type="button"
              disabled={busy}
              onClick={() => goTo(isRegister ? 'login' : 'register')}
            >
              {isRegister ? 'Tilbage til login' : 'Registrér'}
            </button>
          </div>
        </form>

        <button className="secondary auth-back" type="button" disabled={busy} onClick={onBack}>
          Tilbage til Travel Planner
        </button>
      </section>
    </main>
  )
}