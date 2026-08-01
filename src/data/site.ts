/**
 * Single source of truth for Name / Address / Phone (NAP) data, socials,
 * navigation and the structured lists used across the site. No contact
 * details should be hard-coded in components — import from here.
 */

export const site = {
  name: 'Grazing Concepts',
  legalName: 'Grazing Concepts',
  tagline: 'Livestock partnering with nature',
  url: 'https://grazingconcepts.africa',
  description:
    'Training, consultancy and Ecological Outcome Verification monitoring for regenerative rangelands in Zimbabwe. Based in Gweru.',
  mission:
    'Grazing Concepts facilitates the sustainable coexistence of livestock in nature to stimulate prosperous societies.',
  values: 'Fairness · Respect · Transparency',

  address: {
    street: 'Plot 455 Rubi Block',
    locality: 'Gweru',
    region: 'Midlands Province',
    country: 'Zimbabwe',
    countryCode: 'ZW',
  },

  geo: {
    lat: -19.4614,
    lng: 29.8022,
    // Bounding box for the keyless OpenStreetMap embed (drop in the exact
    // surveyed plot coordinates when they are available).
    bbox: '29.70,-19.55,29.92,-19.37',
  },

  phones: [
    { label: 'Primary', number: '+263 77 640 7914', tel: '+263776407914' },
  ],

  whatsapp: {
    number: '+263 77 640 7914',
    link: 'https://wa.me/263776407914',
  },

  emails: [
    { label: 'General', address: 'grazingconceptszw@gmail.com' },
  ],

  socials: {
    linkedin: 'https://www.linkedin.com/in/mupenyu-mberi-97077389/',
  },
} as const;

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Field Journal', href: '/journal' },
] as const;

export const practice = [
  'Holistic planned grazing',
  'Whole-community decisions',
  'Biomonitoring & EOV',
  'Livestock Hub',
] as const;

export const eovPillars = [
  {
    title: 'Outcome based',
    body: 'We measure what the land actually does — soil, water, biodiversity, function — not the practices we hope work.',
  },
  {
    title: 'Contextually relevant',
    body: 'Readings are taken and judged against the specific ecosystem and the goals of the people managing it.',
  },
  {
    title: 'Farmer first',
    body: 'Monitoring is built to be run by the people on the land, giving them decisions they can act on the same season.',
  },
] as const;

export interface Partner {
  name: string;
  site: string | null;
  relation: string;
  note: string;
}

export const partners: Partner[] = [
  {
    name: 'Savory Institute',
    site: 'https://savory.global/',
    relation: 'Holistic Management',
    note: 'Regenerating the world’s grasslands through Holistic Management and the Ecological Outcome Verification protocol we monitor to.',
  },
  {
    name: 'PELUM Zimbabwe',
    site: 'https://pelumzimbabwe.org/',
    relation: 'Farmer networks',
    note: 'Participatory Ecological Land Use Management — promoting agroecology with small-scale farmers, and our partner in joint biomonitoring training.',
  },
  {
    name: 'Eastern & Southern Africa Pastoralist Network',
    site: 'https://esapn.org/',
    relation: 'Regional advocacy',
    note: 'A regional body representing pastoralists across Eastern and Southern Africa, safeguarding land rights, mobility and climate resilience.',
  },
  {
    name: 'WAMIP',
    site: 'https://wamipglobal.com/',
    relation: 'Pastoralist alliance',
    note: 'The World Alliance of Mobile Indigenous Peoples & Pastoralists — defending pastoralist livelihoods, common resources and rights worldwide.',
  },
  {
    name: 'World Wetland Network',
    site: 'https://worldwetland.network/language/en/',
    relation: 'Conservation network',
    note: 'A global network building the capacity of local people to deliver effective wetland conservation.',
  },
  {
    name: 'GRTTS',
    site: 'https://www.grtts.co.zw/',
    relation: 'Ranger training',
    note: 'Game Ranger & Tracker Training Specialist — a Zimbabwean company training, deploying and managing anti-poaching rangers.',
  },
  {
    name: 'Toro Ranch',
    site: null,
    relation: 'Ranch · Mozambique',
    note: 'Field programme partner in Mozambique.',
  },
  {
    name: 'Spears Ranch',
    site: null,
    relation: 'Ranch · Mozambique',
    note: 'Field programme partner in Mozambique.',
  },
  {
    name: 'Qinisa Initiative',
    site: null,
    relation: 'Partner',
    note: 'Partner organisation.',
  },
];

export const trainingCourses = [
  { course: 'Sharing landscapes — people, nature and money', length: '3 days' },
  { course: 'Whole-community decision making', length: '2 days' },
  { course: 'Regenerating rangelands through holistic planned grazing', length: '5 days' },
  { course: 'Regenerative livestock management', length: '4 days' },
  { course: 'Short-term community-based monitoring for holistic management', length: '2 days' },
  { course: 'Long-term monitoring for holistic management', length: '3 days' },
  { course: 'Marketing of farm products — a holistic approach', length: '2 days' },
] as const;

export const engagementSteps = [
  {
    num: '01',
    title: 'Context',
    body: 'Two days on your land with the people who manage it. We define the whole under management, the resource base and what success has to look like financially, ecologically and socially.',
  },
  {
    num: '02',
    title: 'Plan',
    body: 'A grazing and land plan built with the managers, not handed to them — recovery periods, herd moves, water, wildlife and the crop calendar on one chart.',
  },
  {
    num: '03',
    title: 'Train',
    body: 'The people running the plan learn to run it: planned grazing, whole-community decision making, mobile kraaling and short-term monitoring.',
  },
  {
    num: '04',
    title: 'Verify',
    body: 'Fixed transects, seasonal readings and EOV where the market requires it. The plan changes when the land says so — and you have the record to prove what changed.',
  },
] as const;

export const team = [
  {
    name: 'Mupenyu Mberi',
    role: 'Founder · Holistic Practitioner',
    image: '/cattle-herd.jpeg', // TODO: swap in real portrait (public/team/mupenyu-mberi.jpg)
    imageAlt: 'A managed cattle herd on dry-season rangeland near Gweru, Zimbabwe',
    bio: 'Over 15 years in holistic management across commercial and communal landscapes. Accredited holistic practitioner, agribusiness professional and EOV monitor. Leads community livestock programmes linked to Shangani Holistic Ranch and trains farmers in grazing planning, mobile kraaling and biomonitoring with partners including PELUM.',
    contacts: [
      { label: 'Phone', value: '+263 77 640 7914', href: 'tel:+263776407914' },
      { label: 'Email', value: 'grazingconceptszw@gmail.com', href: 'mailto:grazingconceptszw@gmail.com' },
      {
        label: 'LinkedIn',
        value: 'linkedin.com/in/mupenyu-mberi',
        href: 'https://www.linkedin.com/in/mupenyu-mberi-97077389/',
      },
    ],
  },
  {
    name: 'Shingirai Dziva',
    role: 'GIS & Data Science Specialist',
    image: '/veld-tall-grass.jpeg', // TODO: swap in real portrait (public/team/shingirai-dziva.jpg)
    imageAlt: 'Recovered tall grassland running back to scattered trees, Midlands, Zimbabwe',
    bio: 'Five-plus years building spatial and data systems for land and livestock programmes. Turns field monitoring into maps, dashboards and trend lines that managers can act on — and designs the data collection so it survives contact with the rangeland.',
    contacts: [
      { label: 'Email', value: 'grazingconceptszw@gmail.com', href: 'mailto:grazingconceptszw@gmail.com' },
      { label: 'Based', value: 'Gweru, Midlands Province', href: null },
    ],
  },
] as const;
