const section = (count, curve, rise = 0, feature = '') => ({ count, curve, rise, feature });

export const CIRCUITS = [
  {
    id: 'tika-terrace',
    name: 'Tika Terrace Ribbon',
    region: 'First Terrace of Qhuya Marca',
    weather: 'sunrise',
    difficulty: 1,
    description: 'A fast ceremonial opening lap through flower terraces, adobe walls and low morning sun.',
    signature: 'wide rhythmic sweepers, one brave late-braking left',
    palette: {
      skyTop: '#dc7045', skyBottom: '#f3bd66', horizon: '#ffe0a0',
      mountain: '#75543e', farHill: '#547044', nearHill: '#718345',
      fieldA: '#7f944b', fieldB: '#a09a52', road: '#242828', roadAlt: '#282d2c',
      shoulder: '#e9d6a1', edge: '#c94d45', lane: '#fff0cf', rail: '#d89b45', accent: '#39b9a8'
    },
    scenery: ['terrace', 'flower', 'adobe', 'banner', 'alpaca', 'crowd'],
    sections: [
      section(18, 0, 0, 'start'), section(16, 0.75, 0.06), section(10, 0, 0.02),
      section(18, -1.15, 0.1, 'Miraflores Left'), section(12, 0, 0.04), section(18, 1.35, -0.08, 'Flower Wall'),
      section(10, 0, -0.02), section(16, -0.85, -0.06), section(14, 0.45, 0.04),
      section(20, 1.8, -0.04, 'Late Reed Left'), section(12, 0, 0), section(18, -0.55, 0.03), section(16, 0, 0, 'finish')
    ]
  },
  {
    id: 'qhapaq-salt',
    name: 'Qhapaq Salt Causeway',
    region: 'White flats beyond the western mines',
    weather: 'saltGlare',
    difficulty: 2,
    description: 'A blinding white causeway where tiny steering inputs decide who keeps the slipstream.',
    signature: 'long full-throttle arcs and mirror-bright braking boards',
    palette: {
      skyTop: '#71bfd0', skyBottom: '#f7dfad', horizon: '#fff6dc',
      mountain: '#9f8a70', farHill: '#cbbd92', nearHill: '#dfd4a7',
      fieldA: '#e9e0c2', fieldB: '#d8cca8', road: '#343638', roadAlt: '#383a3c',
      shoulder: '#f8efd1', edge: '#37a8b6', lane: '#fffaf0', rail: '#cf7f45', accent: '#c94d75'
    },
    scenery: ['saltPile', 'mirror', 'banner', 'flamingo', 'marker'],
    sections: [
      section(22, 0, 0, 'start'), section(28, 0.9, 0), section(18, 0, 0),
      section(30, -1.25, 0, 'Mirror Arc'), section(14, 0, 0), section(24, 1.45, 0, 'Caravan Right'),
      section(16, 0, 0), section(26, -0.8, 0), section(20, 0.55, 0), section(24, -1.7, 0, 'Flamingo Hook'), section(18, 0, 0, 'finish')
    ]
  },
  {
    id: 'puma-rim',
    name: 'Puma Rim Hillclimb',
    region: 'Ochre canyon above the copper river',
    weather: 'canyonWind',
    difficulty: 3,
    description: 'A narrow climb and plunge along canyon ledges, built around hard braking and short hairpins.',
    signature: 'rising hairpins, falling switchbacks, dust on every mistake',
    palette: {
      skyTop: '#cf7048', skyBottom: '#efad64', horizon: '#ffd79b',
      mountain: '#704531', farHill: '#9b5b38', nearHill: '#bd7041',
      fieldA: '#a96239', fieldB: '#bf7844', road: '#252321', roadAlt: '#292624',
      shoulder: '#d8a25e', edge: '#f0d28b', lane: '#ffe9ba', rail: '#5d8175', accent: '#e85f4c'
    },
    scenery: ['rock', 'cactus', 'cliff', 'banner', 'condor', 'dustSign'],
    sections: [
      section(16, 0, 0.02, 'start'), section(14, 0.75, 0.28), section(12, -2.3, 0.34, 'Puma Paw Hairpin'),
      section(10, 0, 0.24), section(14, 2.1, 0.32, 'Copper Elbow'), section(12, 0.6, 0.18),
      section(16, -1.4, -0.22, 'Rim Drop'), section(10, 0, -0.18), section(14, 1.8, -0.28, 'Dustcomb'),
      section(12, -0.85, -0.12), section(18, 0, 0, 'finish')
    ]
  },
  {
    id: 'chicha-market',
    name: 'Chicha Market Sprint',
    region: 'Old town square of Aukiña Alta',
    weather: 'marketDusk',
    difficulty: 3,
    description: 'A lamplit street sprint squeezed between market stalls, balconies and hand-painted walls.',
    signature: 'square corners, narrow gates and crowds close enough to hear',
    palette: {
      skyTop: '#59485f', skyBottom: '#df8355', horizon: '#ffc57d',
      mountain: '#503d42', farHill: '#6e5146', nearHill: '#845f4d',
      fieldA: '#66513f', fieldB: '#725944', road: '#242525', roadAlt: '#282929',
      shoulder: '#c98655', edge: '#39b9a8', lane: '#ffe9bb', rail: '#e0b05c', accent: '#c94d75'
    },
    scenery: ['market', 'lamp', 'crowd', 'balcony', 'banner', 'textile'],
    sections: [
      section(14, 0, 0, 'start'), section(10, 2.4, 0, 'Weavers Square'), section(8, 0, 0),
      section(10, -2.5, 0, 'Corn Beer Left'), section(12, 0.7, 0.02), section(10, -2.2, 0, 'Balcony Gate'),
      section(12, 0, 0), section(10, 2.35, -0.02, 'Lantern Right'), section(12, -0.75, 0),
      section(14, 1.9, 0, 'Textile Bend'), section(16, 0, 0, 'finish')
    ]
  },
  {
    id: 'kuntur-pass',
    name: 'Kuntur Condor Pass',
    region: 'Stormswept col beneath the twin peaks',
    weather: 'mountainStorm',
    difficulty: 4,
    description: 'A high pass in blowing rain where the fastest line changes with every gust.',
    signature: 'blind crests, cambered sweepers and rain-shiny braking zones',
    palette: {
      skyTop: '#354c5d', skyBottom: '#8ea6a4', horizon: '#ccd6c8',
      mountain: '#394b4a', farHill: '#50665c', nearHill: '#627760',
      fieldA: '#596d54', fieldB: '#687b5a', road: '#202627', roadAlt: '#242b2c',
      shoulder: '#93a18c', edge: '#e7d078', lane: '#e9f0df', rail: '#3fb3a3', accent: '#e85f4c'
    },
    scenery: ['rock', 'ice', 'condor', 'cairn', 'banner', 'stormPole'],
    sections: [
      section(18, 0, 0.06, 'start'), section(16, 1.1, 0.22), section(12, 0, 0.32, 'First Crest'),
      section(18, -1.7, -0.08, 'Condor Dive'), section(10, 0, -0.18), section(16, 1.9, 0.16, 'Storm Wall'),
      section(12, -0.65, 0.22), section(14, 0, 0.3, 'Twin Peak Crest'), section(18, -1.35, -0.28, 'Kuntur Drop'),
      section(14, 0.85, -0.16), section(18, 0, 0, 'finish')
    ]
  },
  {
    id: 'yaku-reed',
    name: 'Yaku Reed Harbor',
    region: 'Floating piers on Lake Chimpu',
    weather: 'lakeMist',
    difficulty: 4,
    description: 'A misty harbor loop over reed causeways, fishing jetties and shallow turquoise water.',
    signature: 'mist-hidden chicanes and traction-hungry exits',
    palette: {
      skyTop: '#5a9195', skyBottom: '#c6d7bc', horizon: '#edf0d3',
      mountain: '#577064', farHill: '#719076', nearHill: '#87a06f',
      fieldA: '#7e996a', fieldB: '#92a96f', road: '#27302d', roadAlt: '#2c3431',
      shoulder: '#d8c98c', edge: '#2fa8ad', lane: '#fff0c9', rail: '#bb7d45', accent: '#fff0cf'
    },
    scenery: ['reed', 'boat', 'pier', 'lamp', 'flamingo', 'fisher'],
    sections: [
      section(16, 0, 0, 'start'), section(14, -1.3, 0.02, 'Reed Gate'), section(10, 1.35, 0, 'Pier Chicane'),
      section(12, 0, 0), section(16, 1.65, 0.04, 'Boatwright Right'), section(12, -0.9, -0.02),
      section(14, -1.75, 0, 'Mist Hook'), section(10, 0, 0), section(16, 0.7, 0.01),
      section(14, -0.65, 0), section(18, 0, 0, 'finish')
    ]
  },
  {
    id: 'illari-observatory',
    name: 'Illari Observatory Loop',
    region: 'Night plateau of the starkeepers',
    weather: 'starNight',
    difficulty: 5,
    description: 'A midnight circuit lit by braziers, star charts and the white dome of the high observatory.',
    signature: 'long luminous arcs where slipstream timing is everything',
    palette: {
      skyTop: '#151c2f', skyBottom: '#39445d', horizon: '#8b795f',
      mountain: '#252d37', farHill: '#303c42', nearHill: '#3d4b44',
      fieldA: '#35463c', fieldB: '#405044', road: '#1d2427', roadAlt: '#22292c',
      shoulder: '#6c6f5e', edge: '#e0a94f', lane: '#f7edc6', rail: '#39b9a8', accent: '#c94d75'
    },
    scenery: ['observatory', 'brazier', 'stoneRing', 'banner', 'lamp', 'astrolabe'],
    sections: [
      section(20, 0, 0, 'start'), section(26, 1.1, 0.04, 'Astronomer Arc'), section(18, 0, 0.02),
      section(24, -1.45, -0.04, 'Meteor Bend'), section(16, 0.65, 0.03), section(24, 1.55, 0, 'Dome Carousel'),
      section(16, 0, 0), section(22, -0.9, -0.02), section(20, 0.55, 0.01), section(20, 0, 0, 'finish')
    ]
  },
  {
    id: 'sacha-cloud',
    name: 'Sach’a Cloud Forest',
    region: 'Moss terraces above the eastern cloud sea',
    weather: 'cloudMist',
    difficulty: 5,
    description: 'A slick green descent through orchids, hanging moss and clouds that erase the horizon.',
    signature: 'camouflaged braking boards and steep downhill rhythm changes',
    palette: {
      skyTop: '#5f8373', skyBottom: '#bfd0ad', horizon: '#e5e7c8',
      mountain: '#3e5b45', farHill: '#4f704d', nearHill: '#668653',
      fieldA: '#5f814c', fieldB: '#719158', road: '#202a25', roadAlt: '#253029',
      shoulder: '#b4c184', edge: '#e0c65a', lane: '#eef0cf', rail: '#c46b47', accent: '#39b9a8'
    },
    scenery: ['orchid', 'mossTree', 'waterfall', 'cairn', 'banner', 'cloudSign'],
    sections: [
      section(16, 0, 0.02, 'start'), section(14, 1.55, -0.12, 'Orchid Drop'), section(12, -1.45, -0.18, 'Moss Wall'),
      section(10, 0, -0.2), section(16, 2.0, -0.1, 'Waterfall Right'), section(12, 0.7, 0.06),
      section(14, -2.1, 0.08, 'Cloudcap Left'), section(12, 0, 0.04), section(16, 0.8, -0.04),
      section(14, -0.8, -0.02), section(18, 0, 0, 'finish')
    ]
  },
  {
    id: 'apu-weaver',
    name: 'Apu Weaver Circuit',
    region: 'Festival valley below the four guardian peaks',
    weather: 'festivalWind',
    difficulty: 5,
    description: 'The championship finale, a woven ribbon of every surface, color and corner in the highlands.',
    signature: 'a full lap of changing rhythm, capped by the checkered Sun Gate',
    palette: {
      skyTop: '#4e7280', skyBottom: '#e5a661', horizon: '#ffe0a2',
      mountain: '#614a3f', farHill: '#6f6749', nearHill: '#7f814e',
      fieldA: '#778a4b', fieldB: '#92914e', road: '#222726', roadAlt: '#272c2b',
      shoulder: '#e5c077', edge: '#c94d75', lane: '#fff0c9', rail: '#39b9a8', accent: '#e85f4c'
    },
    scenery: ['sunGate', 'textile', 'crowd', 'banner', 'alpaca', 'observatory'],
    sections: [
      section(18, 0, 0, 'start'), section(14, 1.2, 0.08), section(12, -2.3, 0.12, 'Weaver Needle'),
      section(10, 0, 0.08), section(16, 1.7, -0.06, 'Four Peaks Right'), section(12, -0.8, -0.1),
      section(12, 2.25, 0, 'Threadbare Hairpin'), section(14, 0, 0), section(18, -1.55, 0.04, 'Festival Arc'),
      section(12, 0.75, -0.03), section(16, -1.0, 0), section(18, 0, 0, 'finish')
    ]
  }
];

export function circuitById(id) {
  return CIRCUITS.find((circuit) => circuit.id === id) ?? CIRCUITS[0];
}
