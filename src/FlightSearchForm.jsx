import { useEffect, useState } from 'react'
import { searchDestinations } from './services/api'

export default function FlightSearchForm({ search, busy, onChange, onSearch }) {
  const [places, setPlaces] = useState(null)
  const [error, setError] = useState('')

  const city = search.city.trim().toLocaleLowerCase('da-DK')
  const airports = (places ?? []).filter((place) =>
    [place.city, place.country, place.airportCode, place.searchNames].some(
      (value) => value?.toLocaleLowerCase('da-DK').includes(city),
    ),
  )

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

    const airport = airports.find(
      (place) => place.airportCode === search.destination,
    )

    if (airport) onSearch(airport)
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="travel-fields">
        <label>
          Fra lufthavn
          <input
            name="origin"
            placeholder="Fx CPH"
            value={search.origin}
            onChange={(event) => onChange('origin', event.target.value)}
            pattern="[A-Za-z]{3}"
            maxLength={3}
            disabled={busy}
            required
          />
        </label>

        <label>
          Rejsemål
          <input
            type="search"
            placeholder="Fx Oslo"
            value={search.city}
            onChange={(event) => {
              onChange('city', event.target.value)
              onChange('destination', '')
            }}
            disabled={busy}
          />
        </label>

        <label>
          Til lufthavn
          <select
            value={search.destination}
            onChange={(event) => onChange('destination', event.target.value)}
            disabled={busy || airports.length === 0}
            required
          >
            <option value="">
              {places ? 'Vælg lufthavn' : 'Henter lufthavne …'}
            </option>

            {airports.map((place) => (
              <option key={place.airportCode} value={place.airportCode}>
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

      {places && airports.length === 0 && (
        <p role="status">Ingen lufthavne matcher rejsemålet.</p>
      )}

      <div className="travel-actions">
        <button type="submit" disabled={busy || airports.length === 0}>
          {busy ? 'Søger …' : 'Søg flybilletter'}
        </button>
      </div>
    </form>
  )
}