import { useEffect, useState } from 'react'
import AuthPages from './AuthPages'
import FlightSearchForm from './FlightSearchForm'
import HotelDetails from './HotelDetails'
import { featuredHotels } from './services/featuredHotels'
import { searchDestinations } from './services/api'
import './App.css'

const sections = [
  { id: 'flights', label: 'Fly', icon: '✈' },
  { id: 'hotels', label: 'Overnatning', icon: '▤' },
  { id: 'activities', label: 'Aktiviteter', icon: '◇' },
  { id: 'weather', label: 'Vejr', icon: '☀' },
]

const sectionHashes = {
  flights: '#/fly',
  hotels: '#/overnatning',
  activities: '#/aktiviteter',
  weather: '#/vejr',
}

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
  city: '',
  destination: '',
  departureDate: '',
  returnDate: '',
  adults: '1',
}

const nightlyRates = {
  'd-angleterre': 4200,
  'scandic-copenhagen': 1250,
  'hotel-royal': 1350,
  'comwell-hvide-hus': 1050,
  'hotel-legoland': 1650,
  'grand-hotel-oslo': 1850,
  'hotel-continental': 2100,
  'hotel-norge': 1450,
  'britannia-hotel': 2200,
  'hotel-victoria': 1250,
  'grand-hotel-stockholm': 2600,
  'hotel-eggers': 1150,
  'elite-hotel-savoy': 950,
  'stora-hotellet': 1000,
}

const hotelsById = Object.fromEntries(
  Object.values(featuredHotels).flat().map((hotel) => [hotel.id, hotel]),
)

function getSectionFromHash() {
  return sections.find(({ id }) => sectionHashes[id] === window.location.hash)?.id
}

function getHotelFromHash() {
  const match = window.location.hash.match(/^#\/hoteller\/([a-z0-9-]+)$/)

  if (!match || !Object.hasOwn(hotelsById, match[1])) {
    return null
  }

  return hotelsById[match[1]]
}

function getAuthPage() {
  if (window.location.hash === '#/login') return 'login'
  if (window.location.hash === '#/registrer') return 'register'
  return null
}

function sameHotelOffer(left, right) {
  return Boolean(
    left &&
    right &&
    left.id === right.id &&
    left.destination === right.destination &&
    left.checkIn === right.checkIn &&
    left.checkOut === right.checkOut &&
    left.adults === right.adults
  )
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

function BrowseResult({ mode, item, selected, onSelect, onOpenHotel }) {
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
        {Object.hasOwn(hotelsById, item.id) ? (
          <a href={`#/hoteller/${item.id}`} onClick={() => onOpenHotel(item)}>
            <strong>{item.name}</strong>
          </a>
        ) : (
          <strong>{item.name}</strong>
        )}

        <span>{item.locationDescription}</span>
        {item.rating != null && <small>Vurdering {item.rating}/10</small>}

        {item.totalAmount != null && (
          <>
            <strong>{formatMoney(item.totalAmount, item.currency)} i alt</strong>
            <small>
              {item.nights} {item.nights === 1 ? 'nat' : 'nætter'}
              {' · '}
              {item.rooms} {item.rooms === 1 ? 'værelse' : 'værelser'}
            </small>
          </>
        )}

        <button type="button" className="secondary" aria-pressed={selected} onClick={onSelect}>
          {selected ? 'Fjern hotel' : 'Vælg hotel'}
        </button>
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

function DestinationBrowse({ mode, initialCode, dates, selectedHotel, onSelectHotel, onOpenHotel }) {
  const { title, button, list } = browseOptions[mode]
  const [places, setPlaces] = useState(null)
  const [code, setCode] = useState(initialCode)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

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
      const adults = Number(form.get('adults'))

      if (checkOut <= checkIn) {
        setError('Udtjekning skal ligge efter indtjekning.')
        return
      }

      const hotels = featuredHotels[code]

      if (hotels) {
        const nights = (Date.parse(checkOut) - Date.parse(checkIn)) / 86_400_000
        const rooms = Math.ceil(adults / 2)

        setResult({
          city,
          featured: true,
          items: hotels.map((hotel) => ({
            ...hotel,
            destination: code,
            checkIn,
            checkOut,
            adults,
            rooms,
            nights,
            totalAmount: nightlyRates[hotel.id] * nights * rooms,
            currency: 'DKK',
          })),
        })
        return
      }

      const params = new URLSearchParams({
        destination: code,
        checkIn,
        checkOut,
        adults: String(adults),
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
          {result.featured && (
            <p>Udvalgte hoteller med eksempelpriser i DKK. Ledighed er ikke bekræftet.</p>
          )}
          {mode === 'hotels' && result.testData && <p>Testhoteller og eksempelpriser.</p>}
          {mode === 'weather' && result.source && <p>Kilde: {result.source}</p>}
          {result.items.length === 0 && <p>Ingen resultater for denne destination.</p>}

          <ul className="data-grid">
            {result.items.map((item) => (
              <BrowseResult
                key={item.id ?? item.date}
                mode={mode}
                item={item}
                selected={mode === 'hotels' && sameHotelOffer(item, selectedHotel)}
                onSelect={() => onSelectHotel(item)}
                onOpenHotel={onOpenHotel}
              />
            ))}
          </ul>
        </div>
      )}
    </>
  )
}

export default function App() {
  const [section, setSection] = useState(() => getSectionFromHash() ?? 'flights')
  const [detailsHotel, setDetailsHotel] = useState(getHotelFromHash)
  const [hotelOffersById, setHotelOffersById] = useState({})
  const [search, setSearch] = useState(initialSearch)
  const [destination, setDestination] = useState(null)
  const [flightResults, setFlightResults] = useState(null)
  const [selectedFlight, setSelectedFlight] = useState(null)
  const [selectedHotel, setSelectedHotel] = useState(null)
  const [trip, setTrip] = useState(null)
  const [token, setToken] = useState('')
  const [authPage, setAuthPage] = useState(getAuthPage)
  const [showCheckout, setShowCheckout] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const flightPrice = formatMoney(selectedFlight?.total_amount, selectedFlight?.total_currency)
  const hotelPrice = formatMoney(selectedHotel?.totalAmount, selectedHotel?.currency)
  let totalPrice = flightPrice === '—' ? hotelPrice : flightPrice

  if (flightPrice !== '—' && hotelPrice !== '—') {
    totalPrice = selectedFlight.total_currency === selectedHotel.currency
      ? formatMoney(
          Number(selectedFlight.total_amount) + Number(selectedHotel.totalAmount),
          selectedHotel.currency,
        )
      : `${flightPrice} + ${hotelPrice}`
  }

  if (selectedHotel && hotelPrice === '—' && flightPrice !== '—') {
    totalPrice = `${flightPrice} ekskl. hotel`
  }

  function selectHotel(offer) {
    setSelectedHotel((previous) => sameHotelOffer(previous, offer) ? null : offer)
  }

  function rememberHotelOffer(offer) {
    setHotelOffersById((previous) => ({ ...previous, [offer.id]: offer }))
  }

  useEffect(() => {
    function syncPage() {
      const nextAuthPage = getAuthPage()
      const nextHotel = getHotelFromHash()
      const nextSection = getSectionFromHash()

      setAuthPage(nextAuthPage)
      setDetailsHotel(nextHotel)

      if (nextSection) setSection(nextSection)
      if (nextAuthPage || nextHotel) window.scrollTo(0, 0)
    }

    window.addEventListener('hashchange', syncPage)
    return () => window.removeEventListener('hashchange', syncPage)
  }, [])

  function openSection(nextSection) {
    window.history.replaceState(null, '', sectionHashes[nextSection])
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

  function updateSearch(name, value) {
    setSearch((previous) => ({ ...previous, [name]: value }))
    setError('')
  }

  function findFlights(place) {
    const criteria = {
      origin: search.origin.trim().toUpperCase(),
      destination: place.airportCode,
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

    setFlightResults(null)
    setSelectedFlight(null)
    setTrip(null)

    runRequest(async () => {
      const data = await requestJson('/api/search/flights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(criteria),
      })

      if (!Array.isArray(data.offers)) {
        throw new Error('Flysvaret mangler listen over tilbud.')
      }

      setDestination(place)
      setTrip(criteria)
      setFlightResults(data)
    })
  }

  function openLogin() {
    setError('')
    window.location.hash = '/login'
  }

  function closeAuth() {
    const { pathname, search: urlQuery } = window.location

    window.history.replaceState(null, '', `${pathname}${urlQuery}${sectionHashes[section]}`)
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

  const detailsOffer = detailsHotel && hotelOffersById[detailsHotel.id]

  return (
    <>
      {detailsHotel && (
        <HotelDetails
          key={detailsHotel.id}
          hotel={detailsHotel}
          offer={detailsOffer}
          selected={sameHotelOffer(selectedHotel, detailsOffer)}
          onSelect={() => selectHotel(detailsOffer)}
        />
      )}

      <div hidden={Boolean(detailsHotel)}>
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

                    {selectedHotel && (
                      <p>
                        {selectedHotel.name} · {formatDate(selectedHotel.checkIn)}–{formatDate(selectedHotel.checkOut)}
                      </p>
                    )}

                    <p>Dine valg vises her i rejseoversigten.</p>

                    <button className="secondary" type="button" onClick={() => openSection('hotels')}>
                      Tilbage
                    </button>
                  </>
                ) : section === 'flights' ? (
                  <>
                    <h2>Find flybilletter</h2>

                    <FlightSearchForm
                      search={search}
                      busy={busy}
                      onChange={updateSearch}
                      onSearch={findFlights}
                    />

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
                              setSelectedHotel((hotel) =>
                                hotel?.destination === destination?.airportCode ? hotel : null,
                              )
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
                      selectedHotel={selectedHotel}
                      onSelectHotel={selectHotel}
                      onOpenHotel={rememberHotelOffer}
                    />

                    {section === 'hotels' && selectedFlight && (
                      <div className="travel-actions">
                        <button type="button" onClick={openCheckout}>
                          {selectedHotel ? 'Fortsæt med hotel' : 'Fortsæt uden hotel'}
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
                  <div>
                    <dt>Overnatning</dt>
                    <dd>{selectedHotel && hotelPrice === '—' ? 'Pris ikke oplyst' : hotelPrice}</dd>
                  </div>
                  <div><dt>I alt</dt><dd aria-live="polite">{totalPrice}</dd></div>
                </dl>
              </section>

              <section className="travel-card travel-plan" id="rejseplan">
                <Calendar departure={trip?.departureDate} arrival={trip?.returnDate} />

                <div>
                  <h2>Rejseplan</h2>

                  {(selectedFlight && trip) || selectedHotel ? (
                    <ul>
                      {selectedFlight && trip && (
                        <li>{formatDate(trip.departureDate)} · Fly til {destination.city}</li>
                      )}

                      {selectedHotel && (
                        <li>
                          {formatDate(selectedHotel.checkIn)}–{formatDate(selectedHotel.checkOut)}
                          {' · '}{selectedHotel.name}
                        </li>
                      )}

                      {selectedFlight && trip && (
                        <li>{formatDate(trip.returnDate)} · Fly hjem</li>
                      )}
                    </ul>
                  ) : (
                    <p>Vælg et fly eller et hotel for at se din rejseplan.</p>
                  )}
                </div>
              </section>
            </main>
          </div>
        </div>
      </div>
    </>
  )
}