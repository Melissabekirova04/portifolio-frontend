import { useEffect, useState } from 'react'
import { searchDestinations } from './services/api'

const browseModes = {
  hotels: { title: 'Find overnatning', button: 'Søg overnatning', list: 'offers' },
  activities: { title: 'Find aktiviteter og seværdigheder', button: 'Vis aktiviteter', list: 'experiences' },
  weather: { title: 'Se vejrudsigten', button: 'Vis vejr', list: 'week' },
}

function formatHotelPrice(hotel) {
  return new Intl.NumberFormat('da-DK', {
    style: 'currency',
    currency: hotel.currency,
  }).format(hotel.totalAmount)
}

export default function DestinationBrowse({
  mode,
  initialCode = '',
  initialCheckIn = '',
  initialCheckOut = '',
  initialAdults = '1',
}) {
  const { title, button, list } = browseModes[mode]
  const [places, setPlaces] = useState(null)
  const [code, setCode] = useState(initialCode)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  useEffect(() => {
    let active = true

    searchDestinations('').then(
      (destinations) => {
        if (active) setPlaces(destinations)
      },
      (requestError) => {
        if (active) setError(requestError.message)
      },
    )

    return () => {
      active = false
    }
  }, [])

  async function handleSearch(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const city = places.find((place) => place.airportCode === code)?.city ?? code
    const airport = encodeURIComponent(code)

    let path = `/api/destinations/${airport}/experiences`

    setResult(null)
    setError('')

    if (mode === 'weather') {
      path = `/api/weather/destinations/${airport}`
    }

    if (mode === 'hotels') {
      const checkIn = form.get('checkIn')
      const checkOut = form.get('checkOut')

      if (checkOut <= checkIn) {
        setError('Udtjekning skal ligge efter indtjekning.')
        return
      }

      const params = new URLSearchParams({
        destination: code,
        checkIn,
        checkOut,
        adults: form.get('adults'),
      })

      path = `/api/search/hotels?${params}`
    }

    setLoading(true)

    try {
      const response = await fetch(path)
      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.error || `Backenden svarede med HTTP ${response.status}.`)
      }

      if (!Array.isArray(data?.[list])) {
        throw new Error('Backenden returnerede ikke den forventede resultatliste.')
      }

      setResult({ city, items: data[list], testData: data.testData })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <h2>{title}</h2>

      {places === null && !error && <p role="status">Henter destinationer …</p>}
      {places?.length === 0 && <p>Der er ingen destinationer at vælge imellem.</p>}

      {places?.length > 0 && (
        <form onSubmit={handleSearch}>
          <div className="travel-fields">
            <label>
              Destination
              <select
                className="browse-destination"
                value={code}
                required
                disabled={loading}
                onChange={(event) => {
                  setCode(event.target.value)
                  setResult(null)
                  setError('')
                }}
              >
                <option value="">Vælg en by</option>
                {places.map((place) => (
                  <option key={place.airportCode} value={place.airportCode}>
                    {place.city}, {place.country} ({place.airportCode})
                  </option>
                ))}
              </select>
            </label>

            {mode === 'hotels' && (
              <>
                <label>
                  Indtjekning
                  <input name="checkIn" type="date" defaultValue={initialCheckIn}
                    disabled={loading} required />
                </label>
                <label>
                  Udtjekning
                  <input name="checkOut" type="date" defaultValue={initialCheckOut}
                    disabled={loading} required />
                </label>
                <label>
                  Voksne
                  <input name="adults" type="number" min="1" max="9"
                    defaultValue={initialAdults} disabled={loading} required />
                </label>
              </>
            )}
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Henter …' : button}
          </button>
        </form>
      )}

      {error && <p className="travel-error" role="alert">{error}</p>}

      {result && (
        <div className="travel-results">
          <h3>Resultater for {result.city}</h3>
          {mode === 'hotels' && result.testData && <p>Testhoteller og eksempelpriser.</p>}
          {result.items.length === 0 && <p>Ingen resultater for denne destination.</p>}

          <ul className="data-grid">
            {result.items.map((item) => (
              <li key={item.id ?? item.date}>
                {mode === 'weather' ? (
                  <>
                    <strong>{item.date.split('-').reverse().join('.')}</strong>
                    <span>{item.condition}</span>
                    {item.temperatureMin != null && item.temperatureMax != null && (
                      <span>{item.temperatureMin}–{item.temperatureMax} °C</span>
                    )}
                  </>
                ) : (
                  <>
                    <strong>{item.name}</strong>
                    {mode === 'hotels' ? (
                      <>
                        <span>{item.locationDescription}</span>
                        <strong>{formatHotelPrice(item)} i alt</strong>
                        <small>{item.nights} nætter · {item.rooms} værelser</small>
                      </>
                    ) : (
                      <>
                        <span>{item.description}</span>
                        {item.priceNotice && <small>{item.priceNotice}</small>}
                      </>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}