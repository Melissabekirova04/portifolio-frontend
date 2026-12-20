function photo(filename, folder, credit, caption, license = null, useThumbnail = false) {
  const encodedName = encodeURIComponent(filename)
  const baseUrl = 'https://upload.wikimedia.org/wikipedia/commons'
  const src = useThumbnail
    ? `${baseUrl}/thumb/${folder}/${encodedName}/960px-${encodedName}`
    : `${baseUrl}/${folder}/${encodedName}`

  return {
    src,
    caption,
    credit,
    source: `https://commons.wikimedia.org/wiki/File:${encodedName}`,
    license,
  }
}

function license(type, version) {
  const path = type === 'BY' ? 'by' : 'by-sa'

  return {
    label: `CC ${type} ${version}`,
    url: `https://creativecommons.org/licenses/${path}/${version}/`,
  }
}

const shareAlike40 = license('BY-SA', '4.0')
const shareAlike30 = license('BY-SA', '3.0')
const attribution30 = license('BY', '3.0')

function hotel(id, name, locationDescription, cover, extraPhotos = []) {
  return {
    id,
    name,
    locationDescription,
    image: cover.src,
    photoCredit: cover.credit,
    photoSource: cover.source,
    photoLicense: cover.license?.url,
    photos: [cover, ...extraPhotos],
  }
}

export const featuredHotels = {
  CPH: [
    hotel(
      'd-angleterre',
      'Hotel d’Angleterre',
      'Kongens Nytorv, København K',
      photo('Hotel_D´Angleterre.jpg', '4/4c', 'Leif Jørgensen', 'Facaden', shareAlike40, true),
    ),
    hotel(
      'scandic-copenhagen',
      'Scandic Copenhagen',
      'Vester Søgade, København V',
      photo('Scandic_Copenhagen.JPG', 'b/b0', 'Bluescan', 'Hotellets ydre'),
    ),
  ],

  AAR: [
    hotel(
      'hotel-royal',
      'Hotel Royal',
      'Store Torv, Aarhus C',
      photo('Hotel_Royal_(Aarhus)_02.JPG', '6/67', 'RhinoMind', 'Hotellets ydre', shareAlike40),
    ),
  ],

  AAL: [
    hotel(
      'comwell-hvide-hus',
      'Comwell Hvide Hus Aalborg',
      'Ved Kildeparken, Aalborg',
      photo('Comwell_Hvide_Hus_Aalborg.jpg', '1/1d', 'Drlady', 'Hotellets ydre', shareAlike40),
    ),
  ],

  BLL: [
    hotel(
      'hotel-legoland',
      'Hotel LEGOLAND',
      'Ved LEGOLAND, Billund',
      photo('Hotel_Legoland_Billund.jpg', 'e/e9', 'Nemo Le Poisson', 'Hotellets ydre', shareAlike40),
      [
        photo(
          'Ninjago_Hotelværelse.jpg',
          '5/5e',
          'Legoland Billund Resort',
          'NINJAGO-værelse',
          attribution30,
          true,
        ),
      ],
    ),
  ],

  OSL: [
    hotel(
      'grand-hotel-oslo',
      'Grand Hotel Oslo',
      'Karl Johans gate, Oslo',
      photo('Grand_Hotell_Oslo.jpg', '8/83', 'Mahlum', 'Facaden'),
    ),
    hotel(
      'hotel-continental',
      'Hotel Continental',
      'Ved Nationaltheatret, Oslo',
      photo('Hotel_Continental_Oslo.jpg', '5/5a', 'Mahlum', 'Hotellets ydre'),
      [
        photo(
          'Hotel_Continental_i_Oslo,_korridor.jpg',
          '9/97',
          'Bjørn Erik Pedersen',
          'Gang på hotellet',
          shareAlike40,
          true,
        ),
      ],
    ),
  ],

  BGO: [
    hotel(
      'hotel-norge',
      'Hotel Norge',
      'Ved Byparken, Bergen',
      photo('HotelNorge.jpg', '7/7e', 'Aqwis', 'Hotellets ydre', shareAlike30),
    ),
  ],

  TRD: [
    hotel(
      'britannia-hotel',
      'Britannia Hotel',
      'Dronningens gate, Trondheim',
      photo('Britannia_Trondheim.jpg', 'e/e6', 'Jensens', 'Facaden'),
      [
        photo(
          'Britannia_interiør,_2019.jpg',
          '5/5a',
          'Ssu',
          'Interiør på hotellet',
          shareAlike40,
          true,
        ),
      ],
    ),
  ],

  SVG: [
    hotel(
      'hotel-victoria',
      'Hotel Victoria',
      'Ved havnen, Stavanger',
      photo('Hotel_Victoria_Stavanger.jpg', '4/42', 'Olaf Meister', 'Hotellets ydre', shareAlike40),
    ),
  ],

  ARN: [
    hotel(
      'grand-hotel-stockholm',
      'Grand Hôtel Stockholm',
      'Blasieholmen, Stockholm',
      photo('Grand_Hôtel_Stockholm.jpg', 'f/fb', 'Steven Lek', 'Facaden', shareAlike40),
    ),
  ],

  GOT: [
    hotel(
      'hotel-eggers',
      'Hôtel Eggers',
      'Drottningtorget, Göteborg',
      photo(
        'Façade_of_Hotel_Eggers_in_Gothenburg_2.jpg',
        '4/4a',
        'Ann-Sophie Qvarnström',
        'Facaden',
        shareAlike40,
      ),
    ),
  ],

  MMX: [
    hotel(
      'elite-hotel-savoy',
      'Elite Hotel Savoy',
      'Ved Malmö Centralstation',
      photo('Savoy.jpg', 'f/fa', 'Tyke', 'Hotellets ydre', shareAlike30),
    ),
  ],

  UME: [
    hotel(
      'stora-hotellet',
      'Stora Hotellet',
      'Ved Umeälven, Umeå',
      photo(
        'Innetorget_mellan_Väven_och_Stora_hotellet.jpg',
        '3/34',
        'Fredriklarssonphotography',
        'Indendørs torv ved hotellet',
        shareAlike40,
      ),
    ),
  ],
}

export function getHotelPhotos(hotel) {
  return hotel.photos
}