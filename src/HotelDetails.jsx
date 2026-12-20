const hotelDetails = {
  'd-angleterre': {
    address: 'Kongens Nytorv 34, København K',
    description: 'Hotel d’Angleterre ligger på Kongens Nytorv midt i København. Herfra kan du gå mod havnen eller ind gennem de centrale gågader.',
    nearby: ['Nyhavn', 'Det Kongelige Teater', 'Strøget'],
    website: 'https://www.dangleterre.com/en/contact',
  },
  'scandic-copenhagen': {
    address: 'Vester Søgade 6, København V',
    description: 'Hotellet ligger ved Søerne med København H og Tivoli i nærheden. Du kan gå en tur langs vandet eller bruge Hovedbanegården som udgangspunkt for resten af byen.',
    nearby: ['Søerne', 'Tivoli', 'Københavns Hovedbanegård'],
    website: 'https://www.scandichotels.com/en/hotels/scandic-copenhagen',
  },
  'hotel-royal': {
    address: 'Store Torv 4, Aarhus C',
    description: 'Hotel Royal ligger på Store Torv i det centrale Aarhus. Herfra kan du udforske området omkring domkirken og de små gader i Latinerkvarteret.',
    nearby: ['Aarhus Domkirke', 'Latinerkvarteret', 'Aarhus Å'],
    website: 'https://hotelroyal.dk/kontakt/',
  },
  'comwell-hvide-hus': {
    address: 'Vesterbro 2, Aalborg',
    description: 'Hotellet ligger ved Kildeparken tæt på Aalborg Station. Du kan gå en tur i parken eller besøge museet Kunsten.',
    nearby: ['Kildeparken', 'Kunsten Museum of Modern Art', 'Aalborg Station'],
    website: 'https://www.comwell.com/hoteller/comwell-hotel-aalborg',
  },
  'hotel-legoland': {
    address: 'Aastvej 10, Billund',
    description: 'Hotellet ligger ved LEGOLAND og har værelser indrettet med LEGO-temaer. Billund har også LEGO House og en offentlig skulptursti.',
    nearby: ['LEGOLAND Billund', 'LEGO House', 'Skulpturstien'],
    website: 'https://www.legoland.dk/overnatning/her-kan-du-bo/hotel-legoland/',
  },
  'grand-hotel-oslo': {
    address: 'Karl Johans gate 31, Oslo',
    description: 'Grand Hotel ligger på Karl Johans gate i hjertet af Oslo. Herfra kan du se Stortinget og gå mod Slottsparken.',
    nearby: ['Stortinget', 'Det Kongelige Slot og Slottsparken', 'Rådhuspladsen i Oslo'],
    website: 'https://grand.no/en/about-grand',
  },
  'hotel-continental': {
    address: 'Stortingsgata 24–26, Oslo',
    description: 'Hotel Continental ligger centralt ved Nationaltheatret. Der er gåafstand til havnefronten ved Aker Brygge og videre ud mod Tjuvholmen.',
    nearby: ['Nationaltheatret', 'Aker Brygge', 'Tjuvholmen'],
    website: 'https://hotelcontinental.no/en/about/location/',
  },
  'hotel-norge': {
    address: 'Nedre Ole Bulls plass 4, Bergen',
    description: 'Hotel Norge ligger i det centrale Bergen ved Byparken. Herfra kan du fortsætte gennem centrum til Fisketorget og den gamle havnefront ved Bryggen.',
    nearby: ['Byparken', 'Fisketorget', 'Bryggen'],
    website: 'https://www.scandichotels.com/en/hotels/hotel-norge-by-scandic',
  },
  'britannia-hotel': {
    address: 'Dronningens gate 5, Trondheim',
    description: 'Britannia Hotel ligger centralt i Trondheim. Herfra kan du gå til Nidarosdomen eller krydse Gamle Bybro til Bakklandet.',
    nearby: ['Nidarosdomen', 'Gamle Bybro', 'Bakklandet'],
    website: 'https://britannia.no/en/contact-us',
  },
  'hotel-victoria': {
    address: 'Skansegata 1, Stavanger',
    description: 'Hotel Victoria ligger ved havnen i det centrale Stavanger. Herfra kan du gå langs Vågen og udforske de gamle træhuse på den anden side af havnen.',
    nearby: ['Vågen', 'Gamle Stavanger', 'Norsk Oljemuseum'],
    website: 'https://www.hotel-victoria.no/',
  },
  'grand-hotel-stockholm': {
    address: 'Södra Blasieholmshamnen 8, Stockholm',
    description: 'Grand Hôtel ligger ved vandet på Blasieholmen. Nationalmuseum ligger på samme halvø, og på den anden side af vandet ligger slottet og Gamla stan.',
    nearby: ['Nationalmuseum', 'Kungliga slottet', 'Gamla stan'],
    website: 'https://grandhotel.se/en',
  },
  'hotel-eggers': {
    address: 'Drottningtorget 2–4, Göteborg',
    description: 'Hôtel Eggers ligger ved Drottningtorget lige ved Göteborgs centralstation. Den historiske park Trädgårdsföreningen ligger tæt på hotellet.',
    nearby: ['Göteborgs centralstation', 'Trädgårdsföreningen', 'Nordstan'],
    website: 'https://hoteleggers.se/en/about-us/how-to-find-us/',
  },
  'elite-hotel-savoy': {
    address: 'Norra Vallgatan 62, Malmö',
    description: 'Elite Hotel Savoy ligger over for Malmö Central. Herfra kan du gå ind i den gamle bydel til Stortorget og Lilla Torg.',
    nearby: ['Malmö Centralstation', 'Stortorget', 'Lilla Torg'],
    website: 'https://www.elite.se/en/hotels/malmo/elite-hotel-savoy/',
  },
  'stora-hotellet': {
    address: 'Storgatan 46, Umeå',
    description: 'Stora Hotellet ligger centralt i Umeå ved Umeälven. Kulturhuset Väven ligger i samme kvarter, og du kan gå en tur langs floden.',
    nearby: ['Kulturhuset Väven', 'Rådhustorget', 'Stien langs Umeälven'],
    website: 'https://storahotelletumea.se/en/contact/',
  },
}

export default function HotelDetails({ hotel, offer, selected, onSelect }) {
  const details = hotelDetails[hotel.id]

  return (
    <main className="travel-dashboard">
      <header className="travel-header">
        <h1>Travel Planner</h1>
      </header>

      <div className="travel-workspace hotel-details">
        <a href="#/overnatning">← Tilbage til overnatning</a>

        <article className="travel-card hotel-details-card">
          <header>
            <h2>{hotel.name}</h2>
            <p>{details.address}</p>
          </header>

          <div className="hotel-details-info">
            <section>
              <h3>Om hotellet</h3>
              <p>{details.description}</p>
              <a href={details.website}>Hotellets hjemmeside</a>
            </section>

            <section>
              <h3>I nærheden</h3>
              <ul>
                {details.nearby.map((place) => <li key={place}>{place}</li>)}
              </ul>
            </section>
          </div>

          {offer ? (
            <div className="travel-actions">
              <button type="button" onClick={onSelect}>
                {selected ? 'Fjern hotel' : 'Vælg hotel'}
              </button>
              <span role="status">
                {selected ? 'Hotellet er i din rejseplan.' : ''}
              </span>
            </div>
          ) : (
            <p>
              <a href="#/overnatning">
                Søg med datoer for at føje hotellet til din rejseplan.
              </a>
            </p>
          )}
        </article>
      </div>
    </main>
  )
}