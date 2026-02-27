export const CITIES = [
  { id: 'springfield', name: 'Springfield',  state: 'IL', population: 114_394, region: 'Midwest' },
  { id: 'riverside',   name: 'Riverside',    state: 'CA', population: 314_998, region: 'West'    },
  { id: 'oakwood',     name: 'Oakwood',      state: 'OH', population:  48_200, region: 'Midwest' },
  { id: 'lakeside',    name: 'Lakeside',     state: 'WA', population:  73_100, region: 'West'    },
  { id: 'maplewood',   name: 'Maplewood',    state: 'NJ', population:  24_900, region: 'Northeast'},
]

export const CITY_MAP = Object.fromEntries(CITIES.map(c => [c.id, c]))
