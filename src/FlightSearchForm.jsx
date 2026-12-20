import { useEffect, useState } from 'react'
import { searchDestinations } from './services/api'

export default function FlightSearchForm({ search, busy, onChange, onSearch }) {
  const [places, setPlaces] = useState(null)
  const [error, setError] = useState('')

  const airportPlaceholder = places ? 'Vælg lufthavn' : 'Henter lufthavne …'

  useEffect(() => {
    let active = true

    searchDestinations('')
      .then((destinations) => {
        if (active) setPlaces(destinations)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })

    return () => {
      active = false
    }
  }, [])

  function handleSubmit(event) {
    event.preventDefault()

    const airport = places?.find(
      (place) => place.airportCode === search.destination,
    )

    if (airport) onSearch(airport)
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="travel-fields">
        <label>
          Afrejselufthavn
          <select
            value={search.origin}
            onChange={(event) => {
              const origin = event.target.value
              onChange('origin', origin)

              if (origin === search.destination) {
                onChange('destination', '')
              }
            }}
            disabled={busy || !places?.length}
            required
          >
            <option value="">
              {error ? 'Lufthavnene kunne ikke hentes' : airportPlaceholder}
            </option>

            {places?.map((place) => (
              <option key={place.airportCode} value={place.airportCode}>
                {place.city} ({place.airportCode})
              </option>
            ))}
          </select>
        </label>

        <label>
          Ankomstlufthavn
          <select
            value={search.destination}
            onChange={(event) => onChange('destination', event.target.value)}
            disabled={busy || !places?.length}
            required
          >
            <option value="">
              {error ? 'Lufthavnene kunne ikke hentes' : airportPlaceholder}
            </option>

            {places?.map((place) => (
              <option
                key={place.airportCode}
                value={place.airportCode}
                disabled={place.airportCode === search.origin}
              >
                {place.city} ({place.airportCode})
              </option>
            ))}
          </select>
        </label>

        <label>
          Udrejse
          <input
            type="date"
            value={search.departureDate}
            onChange={(event) => onChange('departureDate', event.target.value)}
            disabled={busy}
            required
          />
        </label>

        <label>
          Hjemrejse
          <input
            type="date"
            value={search.returnDate}
            min={search.departureDate || undefined}
            onChange={(event) => onChange('returnDate', event.target.value)}
            disabled={busy}
            required
          />
        </label>

        <label>
          Voksne
          <input
            type="number"
            min="1"
            max="9"
            value={search.adults}
            onChange={(event) => onChange('adults', event.target.value)}
            disabled={busy}
            required
          />
        </label>
      </div>

      {error && <p className="travel-error" role="alert">{error}</p>}

      {places?.length === 0 && (
        <p role="status">Der er ingen lufthavne at vælge imellem.</p>
      )}

      <div className="travel-actions">
        <button type="submit" disabled={busy || !places?.length}>
          {busy ? 'Søger …' : 'Søg flybilletter'}
        </button>
      </div>
    </form>
  )
}