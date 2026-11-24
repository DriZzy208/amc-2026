import type { AddressKey, AddressRecord, Building, Permit } from '@/shared/domain';

import type { SectorRecord } from './types';

// Demo addresses: 4 real addresses from assets/data/addresses.json, chosen for contrasting risks.
// Risk from the City's 2025 grid, buildings from the assessment roll (scripts/data/build_data.py run, Nov. 2026).
//   3767 rue de Mentana       Plateau plex from 1900, heavy rain risk 5
//   10472 boulevard Saint-Laurent  Ahuntsic house in a retention basin
//   5835 rue Thierry          Saint-Léonard house, low risk (rain 1)
//   1410 boulevard Gouin Est  Ahuntsic riverside house, river flood risk 5
// The buildings and permits below are used in mock mode (EXPO_PUBLIC_USE_MOCKS=true), and for these
// 4 addresses when the City's API cannot be reached.

export const DEMO_ADDRESSES: AddressRecord[] = [
  {
    key: '3767|rue de mentana',
    civic: '3767',
    street: 'rue de Mentana',
    borough: 'plateau-mont-royal',
    lat: 45.52223,
    lng: -73.56934,
    risk: { rain: 5, flood: 0, basin: false, heat: 4 },
  },
  {
    key: '10472|boulevard saint-laurent',
    civic: '10472',
    street: 'boulevard Saint-Laurent',
    borough: 'ahuntsic-cartierville',
    lat: 45.54904,
    lng: -73.66758,
    risk: { rain: 4, flood: 0, basin: true, heat: 3 },
  },
  {
    key: '5835|rue thierry',
    civic: '5835',
    street: 'rue Thierry',
    borough: 'saint-leonard',
    lat: 45.59203,
    lng: -73.59506,
    risk: { rain: 1, flood: 0, basin: false, heat: 4 },
  },
  {
    key: '1410|boulevard gouin est',
    civic: '1410',
    street: 'boulevard Gouin Est',
    borough: 'ahuntsic-cartierville',
    lat: 45.56354,
    lng: -73.66454,
    risk: { rain: 3, flood: 5, basin: false, heat: 2 },
  },
];

export const DEMO_BUILDINGS: Record<AddressKey, Building> = {
  '3767|rue de mentana': {
    key: '3767|rue de mentana',
    yearBuilt: 1900,
    floors: 2,
    units: 3,
    usage: 'Logement',
    matricule: '9942-34-8384-3-000-0000',
  },
  '10472|boulevard saint-laurent': {
    key: '10472|boulevard saint-laurent',
    yearBuilt: 1950,
    floors: 2,
    units: 1,
    usage: 'Logement',
    matricule: '9145-74-1267-3-000-0000',
  },
  '5835|rue thierry': {
    key: '5835|rue thierry',
    yearBuilt: 1963,
    floors: 1,
    units: 1,
    usage: 'Logement',
    matricule: '9750-32-8141-8-000-0000',
  },
  '1410|boulevard gouin est': {
    key: '1410|boulevard gouin est',
    yearBuilt: 1955,
    floors: 2,
    units: 1,
    usage: 'Logement',
    matricule: '9147-90-4885-1-000-0000',
  },
};

export const DEMO_PERMITS: Record<AddressKey, Permit[]> = {
  '3767|rue de mentana': [
    {
      id: '3767-2006',
      date: '2006-05-17',
      type: 'Transformation',
      description: 'Réparation des fondations du mur arrière',
      category: 'foundation',
    },
    {
      id: '3767-2008',
      date: '2008-09-03',
      type: 'Transformation',
      description: 'Remplacement des fenêtres en façade',
      category: 'other',
    },
    {
      id: '3767-2010',
      date: '2010-06-22',
      type: 'Transformation',
      description: 'Réfection de la toiture et des solins',
      category: 'roof',
    },
    {
      id: '3767-2012',
      date: '2012-04-11',
      type: 'Transformation',
      description: 'Imperméabilisation des murs de fondation',
      category: 'waterproofing',
    },
    {
      id: '3767-2014',
      date: '2014-10-08',
      type: 'Transformation',
      description: 'Rénovation intérieure du logement du rez-de-chaussée',
      category: 'other',
    },
    {
      id: '3767-2016',
      date: '2016-07-19',
      type: 'Transformation',
      description: 'Remplacement du balcon et de l’escalier avant',
      category: 'other',
    },
  ],
  '5835|rue thierry': [
    {
      id: '2900110245',
      date: '2007-10-02',
      type: 'Agrandissement',
      description: 'Agrandissement du bâtiment en cour avant et en cour arrière, avec sous-sol.',
      category: 'other',
    },
    {
      id: '3003213774',
      date: '2022-12-06',
      type: 'Aménagement de terrain',
      description:
        'Travaux de rénovation en cour avant (entrée, mur de soutènement, allée de garage)',
      category: 'other',
    },
  ],
};

/** Axis-aligned rectangle outline, enough for the demo map. */
function rect(south: number, west: number, north: number, east: number) {
  return [
    { latitude: south, longitude: west },
    { latitude: north, longitude: west },
    { latitude: north, longitude: east },
    { latitude: south, longitude: east },
  ];
}

export const DEMO_SECTORS: SectorRecord[] = [
  {
    id: 'plateau-est',
    name: 'Plateau Est (De Lorimier)',
    borough: 'plateau-mont-royal',
    rainRisk: 3,
    buildingsAtRisk: 1240,
    buildingsProtected: 310,
    pastFloodCalls: 42,
    polygon: rect(45.52, -73.58, 45.532, -73.565),
  },
  {
    id: 'plateau-ouest',
    name: 'Mile End',
    borough: 'plateau-mont-royal',
    rainRisk: 2,
    buildingsAtRisk: 620,
    buildingsProtected: 240,
    pastFloodCalls: 18,
    polygon: rect(45.518, -73.6, 45.53, -73.581),
  },
  {
    id: 'ahuntsic-est',
    name: 'Ahuntsic Est (Christophe-Colomb)',
    borough: 'ahuntsic-cartierville',
    rainRisk: 4,
    buildingsAtRisk: 1580,
    buildingsProtected: 220,
    pastFloodCalls: 96,
    polygon: rect(45.548, -73.665, 45.562, -73.645),
  },
  {
    id: 'ahuntsic-riviere',
    name: 'Bord-de-l’Eau (boulevard Gouin)',
    borough: 'ahuntsic-cartierville',
    rainRisk: 3,
    buildingsAtRisk: 870,
    buildingsProtected: 290,
    pastFloodCalls: 61,
    polygon: rect(45.562, -73.66, 45.572, -73.635),
  },
  {
    id: 'saint-leonard-nord',
    name: 'Saint-Léonard Nord',
    borough: 'saint-leonard',
    rainRisk: 1,
    buildingsAtRisk: 180,
    buildingsProtected: 95,
    pastFloodCalls: 7,
    polygon: rect(45.583, -73.605, 45.597, -73.58),
  },
  {
    id: 'saint-leonard-sud',
    name: 'Saint-Léonard Sud (Viau)',
    borough: 'saint-leonard',
    rainRisk: 2,
    buildingsAtRisk: 540,
    buildingsProtected: 130,
    pastFloodCalls: 23,
    polygon: rect(45.57, -73.61, 45.583, -73.585),
  },
];
