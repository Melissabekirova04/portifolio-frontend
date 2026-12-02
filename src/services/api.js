async function request(path, options, errorMessage) {
  const response = await fetch(path, options)

  if (!response.ok) {
    throw new Error(`${errorMessage} (HTTP ${response.status}).`)
  }

  return response
}

export async function searchDestinations(query) {
  const params = new URLSearchParams({ search: query })
  const response = await request(
    `/api/destinations?${params}`,
    undefined,
    'Søgningen mislykkedes',
  )
  const destinations = await response.json()

  if (!Array.isArray(destinations)) {
    throw new Error('Søgningen returnerede ikke den forventede liste.')
  }

  return destinations
}

export async function login(email, password) {
  const response = await request(
    '/api/auth/login',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    },
    'Login mislykkedes',
  )
  const { token } = await response.json()

  if (typeof token !== 'string' || !token) {
    throw new Error('Login-svaret mangler et token.')
  }

  return token
}

export async function chooseDestination(airportCode, token) {
  await request(
    '/api/trip-draft',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ destination: airportCode }),
    },
    'Kunne ikke fortsætte med rejsen',
  )
}