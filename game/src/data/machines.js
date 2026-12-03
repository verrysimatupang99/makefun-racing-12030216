export const MACHINES = [
  {
    id: 'chaski-dart', name: 'Chaski Dart', epithet: 'messenger featherweight', tier: 1, price: 0,
    color: '#e9b44c', accent: '#2f8f83', silhouette: 'dart',
    description: 'A narrow courier chassis with a high rear wing; light, honest and easy to rotate.',
    stats: { power: 84, grip: 102, aero: 92, drift: 104, brake: 100, boost: 96 }
  },
  {
    id: 'tika-comet', name: 'T’ika Comet', epithet: 'flower-fairing sprinter', tier: 1, price: 1800,
    color: '#d94f6f', accent: '#fff0cf', silhouette: 'comet',
    description: 'A rounded fiberglass nose and petal-shaped tail built for clean slipstream passes.',
    stats: { power: 91, grip: 96, aero: 108, drift: 93, brake: 98, boost: 104 }
  },
  {
    id: 'puma-paw', name: 'Puma Paw', epithet: 'canyon traction brute', tier: 2, price: 3200,
    color: '#b95635', accent: '#f0d28b', silhouette: 'brute',
    description: 'Wide tracks, exposed cooling ribs and a low crouch that bites out of hairpins.',
    stats: { power: 103, grip: 111, aero: 82, drift: 86, brake: 106, boost: 91 }
  },
  {
    id: 'wayra-kite', name: 'Wayra Kite', epithet: 'wind-carved glider', tier: 2, price: 4200,
    color: '#39b9a8', accent: '#17201e', silhouette: 'kite',
    description: 'Twin sail-like side pods trade tire width for extraordinary stability in fast arcs.',
    stats: { power: 98, grip: 94, aero: 119, drift: 98, brake: 94, boost: 112 }
  },
  {
    id: 'sacha-mule', name: 'Sach’a Mule', epithet: 'cloud-forest climber', tier: 3, price: 6100,
    color: '#4f8f4b', accent: '#e0c65a', silhouette: 'mule',
    description: 'A compact high-torque machine with mudguards like folded leaves and tire grip to spare.',
    stats: { power: 111, grip: 116, aero: 86, drift: 90, brake: 112, boost: 88 }
  },
  {
    id: 'anka-falcon', name: 'Anka Falcon', epithet: 'night apex hunter', tier: 3, price: 7600,
    color: '#2e465d', accent: '#e0a94f', silhouette: 'falcon',
    description: 'A beaked nose, black wing and razor-thin tail lamps; precise at speed, demanding in traffic.',
    stats: { power: 119, grip: 100, aero: 115, drift: 102, brake: 104, boost: 106 }
  },
  {
    id: 'qhapaq-titan', name: 'Qhapaq Titan', epithet: 'royal road brawler', tier: 4, price: 9800,
    color: '#703f78', accent: '#f0b24a', silhouette: 'titan',
    description: 'A broad ceremonial coupe with slab sides and a supercharged charge cooler.',
    stats: { power: 132, grip: 103, aero: 96, drift: 88, brake: 108, boost: 119 }
  },
  {
    id: 'illari-veil', name: 'Illari Veil', epithet: 'starkeeper prototype', tier: 4, price: 12400,
    color: '#ecdfb8', accent: '#39b9a8', silhouette: 'veil',
    description: 'The observatory’s pearl-white prototype: narrow, slippery, and lit like a comet under boost.',
    stats: { power: 126, grip: 107, aero: 124, drift: 108, brake: 110, boost: 115 }
  }
];

export function machineById(id) {
  return MACHINES.find((machine) => machine.id === id) ?? MACHINES[0];
}
