export const CAREER_EVENTS = [
  { id: 'e01-dawn-tika', order: 1, title: 'Dawn over the First Terrace', circuitId: 'tika-terrace', mode: 'grandPrix', laps: 2, tier: 1, purse: 620, objective: 'finish', target: 10, brief: 'Finish the sortie and learn how the terrace ribbon rewards a clean exit.' },
  { id: 'e02-terrace-crown', order: 2, title: 'Flower Crown Terrace Race', circuitId: 'tika-terrace', mode: 'grandPrix', laps: 3, tier: 1, purse: 880, objective: 'podium', target: 3, brief: 'Reach the podium while the morning crowd throws petals across the braking zone.' },
  { id: 'e03-white-causeway', order: 3, title: 'White Causeway Sprint', circuitId: 'qhapaq-salt', mode: 'grandPrix', laps: 2, tier: 1, purse: 940, objective: 'finish', target: 10, brief: 'Survive the glare and keep the car straight over the salt ridges.' },
  { id: 'e04-caravan-elimination', order: 4, title: 'Caravan Mirror Elimination', circuitId: 'qhapaq-salt', mode: 'elimination', laps: 3, tier: 2, purse: 1220, objective: 'podium', target: 3, brief: 'The last machine is called home at each mirror beacon. Stay ahead of the cut.' },
  { id: 'e05-puma-ascent', order: 5, title: 'Puma Paw Ascent', circuitId: 'puma-rim', mode: 'grandPrix', laps: 2, tier: 2, purse: 1320, objective: 'finish', target: 10, brief: 'Climb the copper river rim without cooking the tires in the hairpins.' },
  { id: 'e06-dustcut-elimination', order: 6, title: 'Dustcut Switchback Elimination', circuitId: 'puma-rim', mode: 'elimination', laps: 3, tier: 2, purse: 1510, objective: 'win', target: 1, brief: 'Win a canyon elimination where one brave brake zone decides the whole evening.' },
  { id: 'e07-lantern-market', order: 7, title: 'Lantern Market Rush', circuitId: 'chicha-market', mode: 'grandPrix', laps: 3, tier: 2, purse: 1620, objective: 'podium', target: 3, brief: 'Thread the market gates at dusk while balconies rain paper lanterns.' },
  { id: 'e08-textile-drift', order: 8, title: 'Textile Gate Drift Measure', circuitId: 'chicha-market', mode: 'driftTrial', laps: 2, tier: 2, purse: 1740, objective: 'drift', target: 520, brief: 'Score 520 meters of controlled drift without using the market walls as a brake.' },
  { id: 'e09-condor-climb', order: 9, title: 'Condor Storm Climb', circuitId: 'kuntur-pass', mode: 'grandPrix', laps: 2, tier: 3, purse: 1960, objective: 'finish', target: 10, brief: 'Finish a rain-beaten climb where the fastest line hides behind the crests.' },
  { id: 'e10-kuntur-cut', order: 10, title: 'Kuntur Rain Elimination', circuitId: 'kuntur-pass', mode: 'elimination', laps: 3, tier: 3, purse: 2180, objective: 'podium', target: 3, brief: 'Survive the storm cut and keep the condor banners in sight.' },
  { id: 'e11-reed-harbor', order: 11, title: 'Reed Harbor Mist Race', circuitId: 'yaku-reed', mode: 'grandPrix', laps: 2, tier: 3, purse: 2240, objective: 'podium', target: 3, brief: 'Use brake lights, not memory, when the lake mist erases the pier.' },
  { id: 'e12-pier-drift', order: 12, title: 'Boatwright Pier Drift Measure', circuitId: 'yaku-reed', mode: 'driftTrial', laps: 2, tier: 3, purse: 2380, objective: 'drift', target: 700, brief: 'Score 700 meters of drift on cold tires while staying off the reed bundles.' },
  { id: 'e13-observatory-night', order: 13, title: 'Observatory Nightfall', circuitId: 'illari-observatory', mode: 'grandPrix', laps: 3, tier: 4, purse: 2680, objective: 'podium', target: 3, brief: 'Race under star charts and hold slipstream down the luminous arcs.' },
  { id: 'e14-meteor-slipstream', order: 14, title: 'Meteor Slipstream Duel', circuitId: 'illari-observatory', mode: 'grandPrix', laps: 3, tier: 4, purse: 2920, objective: 'win', target: 1, brief: 'Beat the starkeepers’ fastest invitational field with a final straight pass.' },
  { id: 'e15-cloud-descent', order: 15, title: 'Cloud Forest Descent', circuitId: 'sacha-cloud', mode: 'grandPrix', laps: 2, tier: 4, purse: 3120, objective: 'podium', target: 3, brief: 'Descend through orchids and cloud shadow without flattening the tires.' },
  { id: 'e16-orchid-drift', order: 16, title: 'Orchid Mist Drift Measure', circuitId: 'sacha-cloud', mode: 'driftTrial', laps: 2, tier: 4, purse: 3280, objective: 'drift', target: 860, brief: 'Score 860 meters of drift where grip vanishes and returns without warning.' },
  { id: 'e17-threadbare-semi', order: 17, title: 'Threadbare Festival Semi-Final', circuitId: 'apu-weaver', mode: 'elimination', laps: 3, tier: 5, purse: 3720, objective: 'win', target: 1, brief: 'Win the festival elimination and earn a place beneath the Sun Gate.' },
  { id: 'e18-apu-finale', order: 18, title: 'Apu Weaver Grand Finale', circuitId: 'apu-weaver', mode: 'grandPrix', laps: 4, tier: 5, purse: 4300, objective: 'win', target: 1, brief: 'Win four laps of the woven valley. This is the finish line that means everything.' }
];

const part = (id, name, category, tier, cost, stat, amount, description) => ({
  id, name, category, tier, cost, effect: { stat, amount }, description
});

const families = [
  ['engine', 'power', [
    ['reed-air-horn', 'Reed Air Horn', 'A woven intake horn that breathes cleanly at low altitude.'],
    ['copper-ram-pipe', 'Copper Ram Pipe', 'A hand-bent pipe that sharpens throttle response.'],
    ['condor-cowl', 'Condor Cowl', 'A feathered cowl that feeds the motor on fast straights.'],
    ['sunforge-pistons', 'Sunforge Pistons', 'Heat-stained forged pistons from the canyon cooperative.'],
    ['storm-carburetor', 'Storm Carburetor', 'A twin jet assembly tuned for thin mountain air.'],
    ['apu-firebox', 'Apu Firebox', 'The final ceremonial combustion chamber, loud and relentless.']
  ]],
  ['tires', 'grip', [
    ['terrace-grooves', 'Terrace Grooves', 'Shallow hand-cut grooves for dry packed earth.'],
    ['salt-sipes', 'Salt Sipes', 'Fine rubber slits that bite on polished causeways.'],
    ['canyon-sidewalls', 'Canyon Sidewalls', 'Stone-resistant sidewalls with a square shoulder.'],
    ['mist-weave-tires', 'Mist Weave Tires', 'A soft silica weave that wakes quickly in fog.'],
    ['condor-claws', 'Condor Claws', 'Deep asymmetric tread for wet crests.'],
    ['starlace-slicks', 'Starlace Slicks', 'Night-compound slicks crossed with heat-expanding laces.']
  ]],
  ['aero', 'aero', [
    ['willow-splitter', 'Willow Splitter', 'A light reed splitter that stabilizes the nose.'],
    ['kite-sidepods', 'Kite Sidepods', 'Wind-carved side pods modeled on festival kites.'],
    ['falcon-wing', 'Falcon Wing', 'A black alloy wing with a narrow high-efficiency chord.'],
    ['mirror-diffuser', 'Mirror Diffuser', 'Polished underbody strakes that calm wake turbulence.'],
    ['storm-vanes', 'Storm Vanes', 'Small adjustable vanes for crosswind crests.'],
    ['sun-gate-wing', 'Sun Gate Wing', 'A broad ceremonial wing balanced for the finale.']
  ]],
  ['brakes', 'brake', [
    ['braided-lines', 'Braided Lines', 'Copper-braided hoses that hold pressure deep into corners.'],
    ['stone-cooling-scoops', 'Stone Cooling Scoops', 'Carved stone ducts that pull dust away from the discs.'],
    ['reed-ceramic-discs', 'Reed Ceramic Discs', 'Light ceramic discs fired with reed ash.'],
    ['condor-calipers', 'Condor Calipers', 'Four-piston calipers with a firm initial bite.'],
    ['nightcool-rotors', 'Nightcool Rotors', 'Vanes tuned for cold air and repeated downhill stops.'],
    ['apu-anchor-set', 'Apu Anchor Set', 'The heaviest-duty brake set permitted in the series.']
  ]],
  ['boost', 'boost', [
    ['ember-flask', 'Ember Flask', 'A small pressure flask that fills quickly after a drift.'],
    ['wind-scoop', 'Wind Scoop', 'A bright scoop that harvests charge on fast straights.'],
    ['copper-cells', 'Copper Cells', 'Hammered cells that store a longer burst.'],
    ['storm-regulator', 'Storm Regulator', 'Keeps boost delivery smooth when rain cools the intake.'],
    ['meteor-nozzles', 'Meteor Nozzles', 'Twin ceramic nozzles that turn charge into a hard push.'],
    ['illari-comet-core', 'Illari Comet Core', 'A pearl-cored charge system reserved for the fastest machines.']
  ]],
  ['suspension', 'drift', [
    ['willow-links', 'Willow Links', 'Compliant links that let the rear step out progressively.'],
    ['market-camber-kit', 'Market Camber Kit', 'A street tuners’ camber kit for tight square corners.'],
    ['canyon-shocks', 'Canyon Shocks', 'Long-travel shocks that keep the car composed over ledges.'],
    ['mist-swaybars', 'Mist Swaybars', 'Hollow swaybars balanced for slippery harbor boards.'],
    ['star-geometry', 'Star Geometry', 'Observatory-aligned geometry for precise rotation.'],
    ['weaver-diff', 'Weaver Differential', 'A braided-plate differential that meters power sideways.']
  ]]
];

export const WORKSHOP_PARTS = families.flatMap(([category, stat, rows]) =>
  rows.map(([slug, name, description], index) => {
    const tier = index + 1;
    return part(
      `${category}-${slug}`,
      name,
      category,
      tier,
      420 + index * 390 + (category === 'engine' || category === 'boost' ? 120 : 0),
      stat,
      3 + index * 2,
      description
    );
  })
);

export const FEATS = [
  { id: 'first-finish', name: 'First Sun Gate', detail: 'Finish any sortie.' },
  { id: 'first-podium', name: 'Copper Laurel', detail: 'Reach a podium.' },
  { id: 'first-win', name: 'Gold Tassel', detail: 'Win any grand prix or elimination.' },
  { id: 'terrace-laurels', name: 'Tika Laurels', detail: 'Finish on the podium at Tika Terrace.' },
  { id: 'salt-stormer', name: 'Salt Stormer', detail: 'Complete a Qhapaq Salt sortie without leaving the road.' },
  { id: 'canyon-clean', name: 'Puma Clean Climb', detail: 'Finish Puma Rim with fewer than three scrapes.' },
  { id: 'market-thread', name: 'Market Threader', detail: 'Complete Chicha Market without a heavy collision.' },
  { id: 'condor-crest', name: 'Condor Crest', detail: 'Finish Kuntur Pass in the top four.' },
  { id: 'reed-mist', name: 'Reed Mist Reader', detail: 'Finish Yaku Reed in the top four.' },
  { id: 'night-star', name: 'Illari Night Star', detail: 'Podium at the observatory.' },
  { id: 'cloud-master', name: 'Cloud Master', detail: 'Podium in the cloud forest.' },
  { id: 'weaver-champion', name: 'Apu Weaver Champion', detail: 'Win the Apu Weaver finale.' },
  { id: 'drift-apprentice', name: 'Sideways Apprentice', detail: 'Drift 300 meters in one race.' },
  { id: 'drift-master', name: 'Sideways Master', detail: 'Drift 900 meters in one race.' },
  { id: 'boost-finish', name: 'Comet Across the Line', detail: 'Cross the finish line while boosting.' },
  { id: 'wake-rider', name: 'Wake Rider', detail: 'Hold slipstream for twelve seconds in one race.' },
  { id: 'clean-race', name: 'Unbent Bodywork', detail: 'Finish a race with no collision.' },
  { id: 'close-finish', name: 'Photo Tassel', detail: 'Finish within half a second of a rival.' },
  { id: 'comeback', name: 'Valley Comeback', detail: 'Reach the podium after dropping to eighth or lower.' },
  { id: 'elimination-survivor', name: 'Beacon Survivor', detail: 'Survive every cut in an elimination.' },
  { id: 'speedster', name: 'Two-Sixty Star', detail: 'Reach 260 km/h.' },
  { id: 'workshop-first', name: 'First Spanner', detail: 'Buy any workshop part.' },
  { id: 'collector-twelve', name: 'Twelve-Part Collector', detail: 'Own twelve workshop parts.' },
  { id: 'career-completionist', name: 'Qhuya Marca Legend', detail: 'Complete all eighteen sorties.' }
];

export function eventById(id) {
  return CAREER_EVENTS.find((event) => event.id === id) ?? CAREER_EVENTS[0];
}

export function objectiveText(event) {
  if (event.objective === 'win') return 'Win the sortie';
  if (event.objective === 'podium') return `Finish P${event.target} or better`;
  if (event.objective === 'drift') return `Score ${event.target} m of drift`;
  return 'Finish the sortie';
}
