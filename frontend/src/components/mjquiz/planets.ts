import { PlanetDefinition } from './types';

export const MJ_PLANETS: PlanetDefinition[] = [
  { id: 'suri', ta: 'சூரியன்', short: 'சூரி', en: 'Sun' },
  { id: 'san', ta: 'சந்திரன்', short: 'சந்', en: 'Moon' },
  { id: 'sev', ta: 'செவ்வாய்', short: 'செவ்', en: 'Mars' },
  { id: 'puth', ta: 'புதன்', short: 'புத', en: 'Mercury' },
  { id: 'guru', ta: 'குரு', short: 'குரு', en: 'Jupiter' },
  { id: 'suk', ta: 'சுக்கிரன்', short: 'சுக்', en: 'Venus' },
  { id: 'sani', ta: 'சனி', short: 'சனி', en: 'Saturn' },
  { id: 'rahu', ta: 'ராகு', short: 'ராகு', en: 'Rahu' },
  { id: 'kethu', ta: 'கேது', short: 'கேது', en: 'Ketu' },
];

export const MJ_PLANET_BY_ID = new Map<string, PlanetDefinition>(
  MJ_PLANETS.map((planet) => [planet.id, planet])
);
