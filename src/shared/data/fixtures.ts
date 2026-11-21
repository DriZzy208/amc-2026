import type { AddressKey, AddressRecord, Building, Permit } from '@/shared/domain';

import type { SectorRecord } from './types';

// DEMO FIXTURE, replaced by real data.
// Four demo addresses chosen to contrast: permit-rich Plateau plex, high-risk Ahuntsic duplex,
// recent low-risk Saint-Léonard house, riverside Ahuntsic house in a flood zone.
// 3767 rue de Mentana is real (6 permits 2006-2016); the other three are invented.

export const DEMO_ADDRESSES: AddressRecord[] = [
  {
    key: '3767|rue de mentana',
    civic: '3767',
    street: 'rue de Mentana',
    borough: 'plateau-mont-royal',
    lat: 45.5262,
    lng: -73.5728,
    risk: { rain: 3, flood: 0, basin: false },
  },
  {
    key: '10245|avenue christophe-colomb',
    civic: '10245',
    street: 'avenue Christophe-Colomb',
    borough: 'ahuntsic-cartierville',
    lat: 45.5582,
    lng: -73.6553,
    risk: { rain: 4, flood: 0, basin: true },
  },
  {
    key: '6240|rue de lisieux',
    civic: '6240',
    street: 'rue de Lisieux',
    borough: 'saint-leonard',
    lat: 45.587,
    lng: -73.596,
    risk: { rain: 1, flood: 0, basin: false },
  },
  {
    key: '1580|boulevard gouin est',
    civic: '1580',
    street: 'boulevard Gouin Est',
    borough: 'ahuntsic-cartierville',
    lat: 45.5664,
    lng: -73.6428,
    risk: { rain: 2, flood: 3, basin: false },
  },
];

export const DEMO_BUILDINGS: Record<AddressKey, Building> = {
  '3767|rue de mentana': {
    key: '3767|rue de mentana',
    yearBuilt: 1900,
    floors: 2,
    units: 3,
    usage: 'Logement',
    matricule: '9940-38-4512-6-000-0000',
  },
  '10245|avenue christophe-colomb': {
    key: '10245|avenue christophe-colomb',
    yearBuilt: 1925,
    floors: 2,
    units: 2,
    usage: 'Logement',
    matricule: '0047-12-8834-1-000-0000',
  },
  '6240|rue de lisieux': {
    key: '6240|rue de lisieux',
    yearBuilt: 2015,
    floors: 2,
    units: 1,
    usage: 'Logement',
    matricule: '0346-71-2209-4-000-0000',
  },
  '1580|boulevard gouin est': {
    key: '1580|boulevard gouin est',
    yearBuilt: 1956,
    floors: 1,
    units: 1,
    usage: 'Logement',
    matricule: '0150-55-6012-8-000-0000',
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
  '10245|avenue christophe-colomb': [
    {
      id: '10245-1998',
      date: '1998-08-14',
      type: 'Transformation',
      description: 'Réfection de la toiture',
      category: 'roof',
    },
    {
      id: '10245-2011',
      date: '2011-05-30',
      type: 'Transformation',
      description: 'Remplacement de l’escalier extérieur',
      category: 'other',
    },
  ],
  '6240|rue de lisieux': [
    {
      id: '6240-2015',
      date: '2015-03-26',
      type: 'Construction',
      description: 'Construction d’une habitation unifamiliale isolée',
      category: 'other',
    },
    {
      id: '6240-2019',
      date: '2019-06-12',
      type: 'Construction',
      description: 'Construction d’un cabanon',
      category: 'other',
    },
  ],
  '1580|boulevard gouin est': [
    {
      id: '1580-2017',
      date: '2017-09-05',
      type: 'Transformation',
      description: 'Installation d’un clapet antiretour sur le branchement d’égout',
      category: 'backflow',
    },
    {
      id: '1580-2019',
      date: '2019-04-23',
      type: 'Transformation',
      description: 'Réparation de fissures de fondation',
      category: 'foundation',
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
