export const RIVALS = [
  {
    id: 'naira-qente', name: 'Naira Q’ente', short: 'NAI', machineId: 'tika-comet',
    color: '#d94f6f', aggression: 0.72, consistency: 0.86, pace: 1.015,
    style: 'late-braking slipstream passes', quote: 'The finish line is a door, not a wall.'
  },
  {
    id: 'tupaq-raura', name: 'Tupaq Raura', short: 'TUP', machineId: 'puma-paw',
    color: '#b95635', aggression: 0.88, consistency: 0.72, pace: 1.01,
    style: 'elbows-out hairpin defense', quote: 'A corner is a argument. I win arguments.'
  },
  {
    id: 'miski-yana', name: 'Miski Yana', short: 'MIS', machineId: 'wayra-kite',
    color: '#39b9a8', aggression: 0.55, consistency: 0.94, pace: 1.006,
    style: 'metronomic high-speed arcs', quote: 'Wind remembers a clean line.'
  },
  {
    id: 'raul-kusi', name: 'Raúl Kusi', short: 'RAU', machineId: 'chaski-dart',
    color: '#e9b44c', aggression: 0.66, consistency: 0.81, pace: 0.995,
    style: 'opportunist lunges after mistakes', quote: 'Small machine, large patience.'
  },
  {
    id: 'sami-condori', name: 'Sami Condori', short: 'SAM', machineId: 'anka-falcon',
    color: '#2e465d', aggression: 0.8, consistency: 0.89, pace: 1.025,
    style: 'fearless crest commitment', quote: 'Brake after the horizon answers.'
  },
  {
    id: 'lupe-huari', name: 'Lupe Huari', short: 'LUP', machineId: 'sacha-mule',
    color: '#4f8f4b', aggression: 0.62, consistency: 0.91, pace: 1.0,
    style: 'wet-weather traction control by hand', quote: 'Mist is only a slower kind of water.'
  },
  {
    id: 'oto-kinray', name: 'Oto Kinray', short: 'OTO', machineId: 'qhapaq-titan',
    color: '#703f78', aggression: 0.91, consistency: 0.76, pace: 1.018,
    style: 'boost timing and brutal straight speed', quote: 'The loud line is sometimes the right line.'
  },
  {
    id: 'aida-pukllu', name: 'Aida Pukllu', short: 'AID', machineId: 'illari-veil',
    color: '#ecdfb8', aggression: 0.58, consistency: 0.97, pace: 1.03,
    style: 'zero-mistake night pace', quote: 'Stars do not hurry. They still arrive.'
  },
  {
    id: 'wira-utku', name: 'Wira Utku', short: 'WIR', machineId: 'chaski-dart',
    color: '#7fb069', aggression: 0.74, consistency: 0.79, pace: 0.988,
    style: 'sideways crowd-pleasing drifts', quote: 'If the rear tires complain, the crowd is happy.'
  }
];

export function rivalById(id) {
  return RIVALS.find((rival) => rival.id === id) ?? RIVALS[0];
}
