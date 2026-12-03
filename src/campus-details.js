const parking = 'https://gallaudet.edu/public-safety/parking-and-traffic-information/zone-parking-locations-and-restrictions/'

export const details = [
  {
    id: 'north-residences', title: 'North residence halls', category: 'Campus elevation',
    description: 'The land rises toward Ballard West and Ballard North. This view shows the higher residential ground and the transition down toward Lincoln Circle.',
    position: [49, 25, -211], lookAt: [134, 6, -260],
    sourceLabel: 'University residence halls',
    sourceUrl: 'https://gallaudet.edu/residence-life-housing/university-residence-halls/',
  },
  {
    id: 'hanson', title: 'Hanson Plaza and Plaza Dining Hall', category: 'Upper plaza and East/West garages',
    description: 'The dining hall approach is on the upper plaza. Below, the model shows the East and West parking areas and the low-clearance approach from Lincoln Circle.',
    position: [121, 6.6, -144], lookAt: [156, 3.8, -201],
    sourceLabel: 'Street View of the lower approach',
    sourceUrl: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=38.9084471,-76.9924256&heading=30',
  },
  {
    id: 'hanson-upper', title: 'Upper dining plaza', category: 'Plaza Dining Hall',
    description: 'This view looks across the raised pedestrian plaza toward the dining hall. The concrete deck sits above the garage approach.',
    position: [127, 18, -213], lookAt: [210, 7, -243],
    sourceLabel: 'Official campus map',
    sourceUrl: 'https://gallaudet.edu/visit/map-and-directions/',
  },
  {
    id: 'sixth-street', title: 'Sixth Street Garage', category: 'Visitor parking',
    description: 'The west-side visitor garage is near Sixth Street and Tapscott Street. The model shows its footprint with stacked decks and open concrete bays.',
    position: [-310, 22, -6], lookAt: [-252, 3.5, -68],
    sourceLabel: 'Gallaudet parking zones', sourceUrl: parking,
  },
  {
    id: 'field-house', title: 'Field House Garage', category: 'Athletics parking',
    description: 'Gallaudet documents an upper and a lower deck at the Field House garage. Both levels are shown here, with a simplified ramp and bays.',
    position: [188, 22, 262], lookAt: [133, 3, 215],
    sourceLabel: 'Field House garage information',
    sourceUrl: 'https://gallaudetbison.com/news/2023/8/30/general-field-house-entrance-and-parking-garage-renovations.aspx',
  },
  {
    id: 'mssd', title: 'MSSD Garage', category: 'Campus parking',
    description: 'The Model Secondary School for the Deaf garage sits on the higher north side of campus. The decks and openings are simplified.',
    position: [121, 26, -394], lookAt: [207, 3, -381],
    sourceLabel: 'Gallaudet parking zones', sourceUrl: parking,
  },
  {
    id: 'kdes', title: 'KDES Garage', category: 'Campus parking',
    description: 'Gallaudet identifies upper and lower parking at Kendall Demonstration Elementary School. The model shows an approximate two-level structure in the school parking area.',
    position: [355, 24, -228], lookAt: [426, 2, -265],
    sourceLabel: 'Gallaudet parking zones', sourceUrl: parking,
  },
]
