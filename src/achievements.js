export const ACHIEVEMENTS = [
  { id: 'wall-bait', title: 'Against the Wall', description: 'Land a shot on a Ram staggered by a wall or pillar.', weapon: 'scatter' },
  { id: 'sluice-passage', title: 'Under the Gate', description: 'Take the Sluice and clear room 3.', weapon: 'needle' },
  { id: 'act1-ranger', title: 'Ranger of the Hollow', description: 'Clear the Hollow as the Ranger.' },
  { id: 'act1-armorer', title: 'Armorer of the Hollow', description: 'Clear the Hollow as the Armorer.' },
  { id: 'act1-kindler', title: 'Kindler of the Hollow', description: 'Clear the Hollow as the Kindler.' },
];

const actOne = new Set(ACHIEVEMENTS.filter(entry => entry.id.startsWith('act1-')).map(entry => entry.id));
const weaponUnlocks = new Map(ACHIEVEMENTS.filter(entry => entry.weapon).map(entry => [entry.weapon, entry.id]));

export function weaponUnlocked(data, weapon) {
  return data.stats.rooms >= weapon.unlockRooms || data.achievements?.includes(weaponUnlocks.get(weapon.id)) === true;
}

export function awardAchievements(data, events) {
  const earned = [];
  const award = id => {
    if (data.achievements.includes(id)) return;
    data.achievements.push(id);
    earned.push(id);
  };
  for (const event of events) {
    if (event.type === 'ram-stagger-hit') award('wall-bait');
    if (event.type === 'act-clear' && event.act === 1) {
      if (event.route === 'sluice') award('sluice-passage');
      const characterId = `act1-${event.character}`;
      if (actOne.has(characterId)) award(characterId);
    }
  }
  return earned;
}
