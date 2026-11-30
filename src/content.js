// All business text lives here.
// Contact details are intentionally blank until the owner supplies them.
export const CONTACT = {
  phone: '',    // digits with country code, e.g. 9715XXXXXXXX
  whatsapp: '', // digits with country code
};

export const BRAND = 'Dubai Car Recovery';

export const INCLUDE_FULL_DOWN_BOX = true;

// Hero text, word for word as supplied.
export const HERO = {
  pickup: 'Vehicle pickup in Dubai, with delivery anywhere within Dubai or across the UAE.',
  title: 'Car towing & car recovery in Dubai 24/7',
  arrival: 'Within Dubai arrival time 15 minutes',
  description: 'Car towing, luxury & sports car recovery/towing, flatbed car towing & recovery, roadside assistance, car breakdown recovery, desert and off-road car recovery, motorcycle transport, accident car recovery, '
    + (INCLUDE_FULL_DOWN_BOX ? 'Full down and box car recovery, ' : '')
    + 'emergency car recovery and towing, basement car recovery. Call us. We are available 24/7.',
};

// Headings are word for word. Descriptions are newly written with the same meaning.
// [heading, short line, detail, icon, scene]
const ALL = [
  ['Car towing', 'From where it stopped to where you need it.', 'Roadside, home or parking bay: we check that the car rolls and steers, plan the load, strap it down and hand it over at the garage or address you choose.', 'tow', 'hero'],
  ['Breakdown car recovery', 'The engine quit. Your day does not have to.', 'Tell us about lost power, warning lights or leaks. We choose a safe pickup position, load under control and take the car to your workshop, keeping you informed.', 'pulse', 'breakdown'],
  ['Flatbed car towing & recovery', 'All wheels off the road.', 'The car travels on the deck. Clearance, locked wheels and access are talked through first, then it is secured at proper points and unloaded with care.', 'deck', 'loading'],
  ['Car roadside assistance', 'Help at the spot, or a ride to the workshop.', 'Describe what happened and where you are. We judge whether it can be helped at the roadside or should be recovered, and explain the next step before doing it.', 'wrench', 'engine'],
  ['Car accident recovery', 'Moved with the damage in mind.', 'Once the scene is safe and cleared, send photos and mention bent wheels, steering faults or leaks. We plan a controlled pickup suited to the car and the access.', 'impact', 'accident'],
  ['Car battery assistance', 'When it clicks and nothing starts.', 'Share the make, model and symptoms. A jump-start depends on the system and the battery’s condition; if it is not suitable, we talk about recovery instead.', 'battery', 'battery'],
  ['Luxury & Sports car recovery/towing', 'Low noses and rare cars, handled slowly.', 'Mention a low bumper, special suspension or steering lock. We match the transport, securing points and access at both ends, and finish with a careful handover.', 'crown', 'hyper'],
  ['Car towing after tyre damage', 'Do not drive on a damaged wheel.', 'Say which wheel is hit and whether the car still rolls and steers. We load without straining it and carry the car to a tyre centre or garage.', 'tyre', 'tyre'],
  ['Desert and off-road car recovery', 'Stuck in sand is a planning job.', 'Send a map pin and photos and say how deep the car sits. The approach and equipment are decided before any pull, with controlled movement throughout.', 'dune', 'desert'],
  ['Motorcycle transport', 'Upright, strapped and steady.', 'Tell us the bike, its condition and whether the wheels turn. Pickup is planned around balance and contact points, with careful unloading at your destination.', 'bike', 'moto'],
  ['Commercial vehicle recovery', 'Vans, trucks and working vehicles.', 'Give dimensions, loaded weight, cargo status and the fault. We confirm the equipment suits the job before arranging it, so you can plan your working day.', 'truck', 'commercial'],
  ['Vehicle inspection transport', 'To the test centre without driving.', 'Share the appointment, centre and condition of the car. We agree a pickup window, check loading access and arrange transport and handover around your booking.', 'check', 'inspect'],
  ['Full down bed car recovery', 'The bed comes all the way down.', 'For very low cars the bed is lowered to a gentle angle, so the nose and underside stay clear while the vehicle rolls on and is secured.', 'bed', 'basement'],
  ['Full box car recovery', 'Your car travels inside a glass box.', 'A luxury or specialist car rides enclosed. Dimensions, clearance and access are checked first. Ask the team to confirm the equipment for your date.', 'box', 'luxury'],
  ['Vehicle recovery', 'Any stranded vehicle, the right equipment.', 'Where it sits and what state it is in decide the method. Note locked wheels or tight access; we load under control and deliver where agreed.', 'hook', 'stranded'],
  ['Car recovery', 'Broken down today, in the garage next.', 'We ask about condition and access, then collect the car, restrain it securely and unload it with care at a garage, home or another agreed place.', 'car', 'classic'],
  ['Emergency car recovery and towing', 'Urgent, and still done properly.', 'Send an exact pin, the fault and the destination. We check who is nearby and what equipment fits, confirm the arrangement and keep arrival updates clear.', 'beacon', 'night'],
  ['Basement car recovery', 'Low ceilings, tight ramps.', 'Share the ceiling height, parking level and condition. Access and equipment are checked first, then the car is brought up to street level without rushing.', 'ramp', 'basement'],
];
export const SERVICES = ALL
  .map(([name, line, detail, icon, scene]) => ({ name, line, detail, icon, scene }));

// The job itself, told in four photographs.
export const SEQUENCE = [
  ['The truck comes to you', 'Send a pin, landmark or parking level. The pickup is arranged around where your vehicle has stopped.', 'carry'],
  ['Loaded under control', 'The approach, ramp angle and ground clearance are checked before the vehicle moves onto the deck.', 'loading'],
  ['Strapped and checked', 'Each securing point is chosen and tightened before the truck pulls away.', 'strap'],
  ['Delivered where agreed', 'To a garage, test centre or home, anywhere within Dubai or across the UAE.', 'hero'],
];

export const CARRY = [
  ['Sports and supercars', 'Low front ends and wide bodies, loaded slowly.', 'hyper'],
  ['Luxury cars', 'Clearance, suspension and steering lock discussed first.', 'luxury'],
  ['Motorcycles', 'Held upright and restrained for the whole journey.', 'moto'],
  ['Commercial vehicles', 'Dimensions and loaded weight confirmed before booking.', 'commercial'],
];

export const REASONS = [
  ['Secure wheel belts', 'Straps hold each wheel so the car stays where it was loaded.', 'wheel', 'strap'],
  ['Careful loading', 'Ground clearance is watched all the way up the ramp.', 'ramp', 'loading'],
  ['Suitable recovery trucks', 'The transport is chosen for your vehicle and its condition.', 'truck', 'commercial'],
  ['Steady transport', 'Smooth driving keeps jolts to a minimum on the way.', 'road', 'highway'],
  ['Vehicle protection', 'Attentive handling from the first strap to the final handover.', 'shield', 'hero'],
  ['Clear pickup timing', 'You are given an arrival estimate and told if it changes.', 'clock', 'night'],
];

export const STEPS = [
  ['Send your location', 'A map pin, landmark, road exit or parking level.'],
  ['Describe the vehicle', 'Make, model, what happened, and whether it rolls and steers.'],
  ['Confirm time and price', 'Agree both before a truck is dispatched.'],
  ['Loaded and secured', 'The approach is planned, the car restrained.'],
  ['Handed over', 'Garage, test centre, home or anywhere agreed in Dubai or across the UAE.'],
];

export const FAQS = [
  ['What should I have ready for a pickup?', 'Your pickup point, the make and model, what happened and the drop-off address. Say if the car cannot roll, steer or go into neutral.'],
  ['How much does recovery cost?', 'It depends on the vehicle, the distance and what is needed to reach and load it. Confirm the price before you agree to the pickup.'],
  ['How soon can a truck reach me?', 'Within Dubai the arrival time is 15 minutes when a suitable truck is nearby. Traffic, access and availability can change it, so confirm your estimate when you share your location.'],
  ['Can a low-clearance car be recovered?', 'Yes, flatbed transport can be requested for sports and luxury cars. Mention low bumpers, steep ramps or tight parking so loading can be planned.'],
  ['My car is stuck in sand. What do I send?', 'A map pin, the nearest road or track and, if it is safe, a photo of the terrain around the wheels.'],
  ['Can you tow after an accident?', 'Once the scene is safe and the vehicle may be moved, tell us where it is, which parts are damaged and whether the wheels and steering still move.'],
  ['Can I choose the drop-off or book ahead?', 'Yes. Add a garage, testing centre or other destination, and a preferred date and time, then confirm the arrangement with the team.'],
];

// Dubai areas shown on the coverage scene.
export const AREAS = ['Dubai Marina', 'Jebel Ali', 'Al Barsha', 'Al Quoz', 'Jumeirah', 'Business Bay', 'Downtown Dubai', 'Bur Dubai', 'Deira', 'International City'];
