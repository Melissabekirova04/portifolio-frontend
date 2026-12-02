import { useEffect, useState } from 'react'
import { searchDestinations } from './services/api'
import AuthPages from './AuthPages'
import './App.css'

const sections = [
  { id: 'flights', label: 'Fly', icon: '✈' },
  { id: 'hotels', label: 'Overnatning', icon: '▤' },
  { id: 'activities', label: 'Aktiviteter', icon: '◇' },
  { id: 'weather', label: 'Vejr', icon: '☀' },
]

const browseOptions = {
  hotels: { title: 'Find overnatning', button: 'Søg overnatning', list: 'offers' },
  activities: {
    title: 'Find aktiviteter og seværdigheder',
    button: 'Vis aktiviteter',
    list: 'experiences',
  },
  weather: { title: 'Se vejrudsigten', button: 'Vis vejr', list: 'week' },
}

const initialSearch = {
  origin: 'CPH',
  query: '',
  departureDate: '',
  returnDate: '',
  adults: '1',
}

const destinationSelectStyle = {
  width: '100%',
  minWidth: 0,
  padding: '8px',
  border: '1px solid var(--line)',
  borderRadius: '9px',
  background: '#fffef7',
  color: 'var(--ink)',
  font: 'inherit',
}

function getAuthPage() {
  if (window.location.hash === '#/login') return 'login'
  if (window.location.hash === '#/registrer') return 'register'
  return null
}

async function requestJson(path, options) {
  const response = await fetch(path, options)
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.error || `Backenden svarede med HTTP ${response.status}.`)
  }

  if (data === null) {
    throw new Error('Backenden returnerede ikke JSON. Kontrollér API-forbindelsen.')
  }

  return data
}

function formatDate(value) {
  return value ? value.split('-').reverse().join('.') : '—'
}

function formatMoney(amount, currency) {
  if (amount == null || amount === '' || !Number.isFinite(Number(amount)) || !currency) {
    return '—'
  }

  return new Intl.NumberFormat('da-DK', {
    style: 'currency',
    currency,
  }).format(Number(amount))
}

function FlightDetails({ offer }) {
  return (
    <>
      <strong>
        {offer.owner?.name || 'Flytilbud'} · {formatMoney(offer.total_amount, offer.total_currency)}
      </strong>

      {offer.slices?.map((slice, index) => {
        const first = slice.segments?.[0]
        const last = slice.segments?.at(-1)
        const segmentCount = slice.segments?.length ?? 0

        return (
          <span key={slice.id ?? index}>
            {index === 0 ? 'Udrejse' : 'Hjemrejse'}
            {' · '}{slice.origin?.iata_code} → {slice.destination?.iata_code}
            {first?.departing_at && ` · ${first.departing_at.slice(11, 16)}`}
            {last?.arriving_at && `–${last.arriving_at.slice(11, 16)}`}
            {segmentCount > 1 && ` · ${segmentCount - 1} stop`}
            {segmentCount === 1 && ' · Direkte'}
          </span>
        )
      })}
    </>
  )
}

function Calendar({ departure, arrival }) {
  const reference = departure ? new Date(`${departure}T12:00:00`) : new Date()
  const year = reference.getFullYear()
  const month = reference.getMonth()
  const offset = (new Date(year, month, 1).getDay() + 6) % 7
  const days = new Date(year, month + 1, 0).getDate()

  const heading = new Intl.DateTimeFormat('da-DK', {
    month: 'long',
    year: 'numeric',
  }).format(reference)

  return (
    <div>
      <h2 className="calendar-title">{heading}</h2>

      <div className="calendar-grid">
        {['Ma', 'Ti', 'On', 'To', 'Fr', 'Lø', 'Sø'].map((day) => (
          <strong key={day}>{day}</strong>
        ))}

        {Array.from({ length: offset }, (_, index) => (
          <span key={`empty-${index}`} />
        ))}

        {Array.from({ length: days }, (_, index) => {
          const day = index + 1
          const date = [
            year,
            String(month + 1).padStart(2, '0'),
            String(day).padStart(2, '0'),
          ].join('-')
          const selected = departure && arrival && date >= departure && date <= arrival

          return (
            <time key={date} dateTime={date} className={selected ? 'selected-day' : undefined}>
              {day}
            </time>
          )
        })}
      </div>
    </div>
  )
}

function BrowseResult({ mode, item }) {
  if (mode === 'weather') {
    return (
      <li>
        <strong>{formatDate(item.date)}</strong>
        <span>{item.condition}</span>
        {item.temperatureMin != null && item.temperatureMax != null && (
          <span>{item.temperatureMin}–{item.temperatureMax} °C</span>
        )}
      </li>
    )
  }

  if (mode === 'hotels') {
    return (
      <li>
        <strong>{item.name}</strong>
        <span>{item.locationDescription}</span>
        {item.rating != null && <small>Vurdering {item.rating}/10</small>}
        <strong>{formatMoney(item.totalAmount, item.currency)} i alt</strong>
        <small>{item.nights} nætter · {item.rooms} værelser</small>
      </li>
    )
  }

  return (
    <li>
      <strong>{item.name}</strong>
      <span>{item.description}</span>
      {item.priceNotice && <small>{item.priceNotice}</small>}
    </li>
  )
}

function DestinationBrowse({ mode, initialCode, dates }) {
  const { title, button, list } = browseOptions[mode]
  const [places, setPlaces] = useState(null)
  const [code, setCode] = useState(initialCode)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    requestJson('/api/destinations', { signal: controller.signal })
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error('Backenden returnerede ikke en destinationsliste.')
        }

        if (!controller.signal.aborted) setPlaces(data)
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(requestError.message)
      })

    return () => controller.abort()
  }, [])

  async function handleSearch(event) {
    event.preventDefault()

    const form = new FormData(event.currentTarget)
    const airport = encodeURIComponent(code)
    const city = places.find((place) => place.airportCode === code)?.city ?? code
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
      const data = await requestJson(path)

      if (!Array.isArray(data[list])) {
        throw new Error('Backenden returnerede ikke den forventede resultatliste.')
      }

      setResult({
        city,
        items: data[list],
        testData: data.testData,
        source: data.source,
      })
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
                style={destinationSelectStyle}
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
                  <input
                    name="checkIn"
                    type="date"
                    defaultValue={dates.departureDate}
                    disabled={loading}
                    required
                  />
                </label>

                <label>
                  Udtjekning
                  <input
                    name="checkOut"
                    type="date"
                    defaultValue={dates.returnDate}
                    disabled={loading}
                    required
                  />
                </label>

                <label>
                  Voksne
                  <input
                    name="adults"
                    type="number"
                    min="1"
                    max="9"
                    defaultValue={dates.adults}
                    disabled={loading}
                    required
                  />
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
          {mode === 'weather' && result.source && <p>Kilde: {result.source}</p>}
          {result.items.length === 0 && <p>Ingen resultater for denne destination.</p>}

          <ul className="data-grid">
            {result.items.map((item) => (
              <BrowseResult key={item.id ?? item.date} mode={mode} item={item} />
            ))}
          </ul>
        </div>
      )}
    </>
  )
}

export default function App() {
  const [section, setSection] = useState('flights')
  const [search, setSearch] = useState(initialSearch)
  const [destinations, setDestinations] = useState(null)
  const [destination, setDestination] = useState(null)
  const [flightResults, setFlightResults] = useState(null)
  const [selectedFlight, setSelectedFlight] = useState(null)
  const [trip, setTrip] = useState(null)
  const [token, setToken] = useState('')
  const [authPage, setAuthPage] = useState(getAuthPage)
  const [showCheckout, setShowCheckout] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const flightPrice = formatMoney(selectedFlight?.total_amount, selectedFlight?.total_currency)

  useEffect(() => {
    function syncAuthPage() {
      const nextPage = getAuthPage()
      setAuthPage(nextPage)
      if (nextPage) window.scrollTo(0, 0)
    }

    window.addEventListener('hashchange', syncAuthPage)
    return () => window.removeEventListener('hashchange', syncAuthPage)
  }, [])

  function openSection(nextSection) {
    setSection(nextSection)
    setShowCheckout(false)
    setError('')
  }

  async function runRequest(action) {
    setBusy(true)
    setError('')

    try {
      await action()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  function updateSearch(event) {
    const { name, value } = event.target
    setSearch((previous) => ({ ...previous, [name]: value }))
    setError('')
  }

  function setFlightDestination(place) {
    setDestination(place)
    setDestinations(null)
    setFlightResults(null)
    setSelectedFlight(null)
    setTrip(null)
    setError('')
  }

  function findDestinations(event) {
    event.preventDefault()
    const query = search.query.trim()

    if (!query) {
      setError('Skriv en by eller et land.')
      return
    }

    setDestinations(null)
    runRequest(async () => setDestinations(await searchDestinations(query)))
  }

  function findFlights(event) {
    event.preventDefault()

    const criteria = {
      origin: search.origin.trim().toUpperCase(),
      destination: destination.airportCode,
      departureDate: search.departureDate,
      returnDate: search.returnDate,
      adults: Number(search.adults),
      directOnly: false,
    }

    if (criteria.origin === criteria.destination) {
      setError('Vælg forskellige lufthavne til afrejse og destination.')
      return
    }

    if (criteria.returnDate <= criteria.departureDate) {
      setError('Hjemrejsen skal ligge efter udrejsen.')
      return
    }

    runRequest(async () => {
      const data = await requestJson('/api/search/flights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(criteria),
      })

      if (!Array.isArray(data.offers)) {
        throw new Error('Flysvaret mangler listen over tilbud.')
      }

      setTrip(criteria)
      setSelectedFlight(null)
      setFlightResults(data)
    })
  }

  function openLogin() {
    setError('')
    window.location.hash = '/login'
  }

  function closeAuth() {
    const { pathname, search: urlQuery } = window.location
    window.history.replaceState(null, '', `${pathname}${urlQuery}`)
    setAuthPage(null)
  }

  function openCheckout() {
    setError('')
    setShowCheckout(true)

    if (!token) openLogin()
  }

  if (authPage) {
    return (
      <AuthPages
        page={authPage}
        onSignedIn={(nextToken) => {
          setToken(nextToken)
          closeAuth()
        }}
        onBack={() => {
          setShowCheckout(false)
          closeAuth()
        }}
      />
    )
  }

  return (
    <div className="travel-dashboard">
      <aside className="travel-sidebar" aria-label="Genveje">
        <a href="#oversigt" aria-label="Til toppen">◆</a>
        <a href="#budget" aria-label="Budget">◕</a>
        <a href="#rejseplan" aria-label="Rejseplan">▦</a>
      </aside>

      <div className="travel-workspace" id="oversigt">
        <header className="travel-header">
          <h1>Travel Planner</h1>

          {token ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setToken('')
                setShowCheckout(false)
                setError('')
              }}
            >
              Log ud
            </button>
          ) : (
            <button type="button" disabled={busy} onClick={openLogin}>
              Log ind
            </button>
          )}
        </header>

        <nav className="travel-shortcuts" aria-label="Planlæg din rejse">
          {sections.map(({ id, label, icon }) => (
            <button
              key={id}
              type="button"
              disabled={busy}
              aria-pressed={section === id}
              aria-controls="travel-panel"
              onClick={() => openSection(id)}
            >
              <span aria-hidden="true">{icon}</span>
              {label}
            </button>
          ))}
        </nav>

        <main className="travel-grid">
          <section className="travel-card travel-panel" id="travel-panel">
            {showCheckout && token && selectedFlight ? (
              <>
                <h2>Rejseoversigt</h2>

                <div className="flight-details">
                  <FlightDetails offer={selectedFlight} />
                </div>

                <p>Det er endnu ikke muligt at gemme eller booke flyvalget herfra.</p>

                <button className="secondary" type="button" onClick={() => openSection('hotels')}>
                  Tilbage
                </button>
              </>
            ) : section === 'flights' ? (
              <>
                <h2>{destination ? `Find fly til ${destination.city}` : 'Hvor vil du rejse hen?'}</h2>

                {destination ? (
                  <form onSubmit={findFlights}>
                    <div className="travel-fields">
                      <label>
                        Fra lufthavn
                        <input
                          name="origin"
                          value={search.origin}
                          onChange={updateSearch}
                          pattern="[A-Za-z]{3}"
                          maxLength={3}
                          required
                        />
                      </label>

                      <label>
                        Til lufthavn
                        <input
                          value={`${destination.city} (${destination.airportCode})`}
                          readOnly
                        />
                      </label>

                      <label>
                        Udrejse
                        <input
                          name="departureDate"
                          type="date"
                          value={search.departureDate}
                          onChange={updateSearch}
                          required
                        />
                      </label>

                      <label>
                        Hjemrejse
                        <input
                          name="returnDate"
                          type="date"
                          value={search.returnDate}
                          min={search.departureDate || undefined}
                          onChange={updateSearch}
                          required
                        />
                      </label>

                      <label>
                        Voksne
                        <input
                          name="adults"
                          type="number"
                          min="1"
                          max="9"
                          value={search.adults}
                          onChange={updateSearch}
                          required
                        />
                      </label>
                    </div>

                    <div className="travel-actions">
                      <button type="submit" disabled={busy}>
                        {busy ? 'Søger …' : 'Søg fly'}
                      </button>
                      <button
                        className="secondary"
                        type="button"
                        disabled={busy}
                        onClick={() => setFlightDestination(null)}
                      >
                        Skift destination
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={findDestinations}>
                    <label>
                      Destination
                      <input
                        name="query"
                        type="search"
                        placeholder="Fx Oslo"
                        value={search.query}
                        onChange={updateSearch}
                        required
                      />
                    </label>

                    <button type="submit" disabled={busy}>
                      {busy ? 'Søger …' : 'Søg destination'}
                    </button>
                  </form>
                )}

                {destinations?.length === 0 && <p>Ingen destinationer fundet.</p>}

                {destinations?.map((place) => (
                  <button
                    className="travel-option"
                    key={place.airportCode}
                    type="button"
                    disabled={busy}
                    onClick={() => setFlightDestination(place)}
                  >
                    {place.city}, {place.country} · {place.airportCode}
                  </button>
                ))}

                {flightResults && (
                  <div className="travel-results">
                    <h3>Flytilbud</h3>

                    {flightResults.liveMode === false && <p>Tilbud fra Duffels testmiljø.</p>}
                    {flightResults.offers.length === 0 && (
                      <p>{flightResults.message || 'Ingen fly fundet.'}</p>
                    )}

                    {flightResults.offers.map((offer) => (
                      <button
                        className="travel-option flight-details"
                        key={offer.id}
                        type="button"
                        disabled={busy}
                        aria-pressed={selectedFlight?.id === offer.id}
                        onClick={() => {
                          setSelectedFlight(offer)
                          openSection('hotels')
                        }}
                      >
                        <FlightDetails offer={offer} />
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                <DestinationBrowse
                  key={section}
                  mode={section}
                  initialCode={destination?.airportCode ?? ''}
                  dates={trip ?? search}
                />

                {section === 'hotels' && selectedFlight && (
                  <div className="travel-actions">
                    <button type="button" onClick={openCheckout}>
                      Fortsæt uden hotel
                    </button>
                    <button
                      className="secondary"
                      type="button"
                      onClick={() => openSection('flights')}
                    >
                      Tilbage til fly
                    </button>
                  </div>
                )}
              </>
            )}

            {error && <p className="travel-error" role="alert">{error}</p>}
          </section>

          <section className="travel-card" id="budget">
            <h2>Budget</h2>
            <dl className="travel-budget">
              <div><dt>Fly</dt><dd>{flightPrice}</dd></div>
              <div><dt>Overnatning</dt><dd>—</dd></div>
              <div><dt>I alt</dt><dd>{flightPrice}</dd></div>
            </dl>
          </section>

          <section className="travel-card travel-plan" id="rejseplan">
            <Calendar departure={trip?.departureDate} arrival={trip?.returnDate} />

            <div>
              <h2>Rejseplan</h2>
              {selectedFlight && trip ? (
                <ol>
                  <li>{formatDate(trip.departureDate)} · Fly til {destination.city}</li>
                  <li>{formatDate(trip.returnDate)} · Fly hjem</li>
                </ol>
              ) : (
                <p>Vælg et fly for at se din rejseplan.</p>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}