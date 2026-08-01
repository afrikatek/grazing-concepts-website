/**
 * Photography sources in one place.
 *
 * These are the client's own field photographs (supplied July 2026), optimised
 * into /public. Swap or add here — nothing else references image paths directly.
 */

export const images = {
  // Home hero — the cattle herd on dry-season rangeland.
  cattleHerd: {
    src: '/cattle-herd.jpeg',
    alt: 'A mixed Nguni and Brahman herd held together on dry-season rangeland, a herder watching from behind the fence',
  },
  // Biomonitoring in the field — farmers reading data in tall grass.
  biomonitoring: {
    src: '/biomonitoring.jpeg',
    alt: 'Two agropastoral farmers recording monitoring data on a clipboard among tall grass',
  },
  // Goats and kids in a kraal.
  goatsKraal: {
    src: '/goats-kraal.jpeg',
    alt: 'Goats and their kids gathered around a feed cart in a shaded kraal',
  },
  // Recovered veld — grass close-up.
  veldGrass: {
    src: '/veld-grass.jpeg',
    alt: 'Dense, recovering perennial grass covering the ground',
  },
  // Tall recovered grassland with scattered trees.
  veldTall: {
    src: '/veld-tall-grass.jpeg',
    alt: 'Tall recovered grassland running back to scattered trees under a clear sky',
  },
} as const;
