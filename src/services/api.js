async function request(path, options, errorMessage) {
  let response

  try {
    response = await fetch(path, options)
  } catch (error) {
    throw new Error(
      `${errorMessage}. Browseren kunne ikke gennemføre kaldet til ${path}.`,
      { cause: error },
    )
  }

  if (!response.ok) {
    throw new Error(`${errorMessage} (HTTP ${response.status}).`)
  }

  return response
}

let destinationListRequest

export function searchDestinations(query = '') {
  const search = query.trim()

  if (search) {
    const params = new URLSearchParams({ search })
    return fetchDestinations(`/api/destinations?${params}`)
  }

  destinationListRequest ??= fetchDestinations('/api/destinations').catch(
    (error) => {
      destinationListRequest = undefined
      throw error
    },
  )

  return destinationListRequest
}

async function fetchDestinations(path) {
  const response = await request(
    path,
    undefined,
    'Kunne ikke hente destinationer',
  )
  const destinations = await response.json()

  if (!Array.isArray(destinations)) {
    throw new Error('API-svaret indeholder ikke en liste med destinationer.')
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