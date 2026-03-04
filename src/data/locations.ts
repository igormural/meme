import type { LocationConfig } from '../engine/GameState';

export const LOCATIONS: LocationConfig[] = [
  {
    id: 'residential',
    name: 'Residential Area',
    dailyTraffic: [80, 120],
    monthlyRent: 400,
    competitionLevel: 20,
    description: 'Stable but fewer people. Low rent, low competition.',
  },
  {
    id: 'university',
    name: 'Near University',
    dailyTraffic: [150, 250],
    monthlyRent: 700,
    competitionLevel: 45,
    description: 'High traffic but seasonal (summer -60%). Young audience.',
  },
  {
    id: 'downtown',
    name: 'Downtown',
    dailyTraffic: [200, 350],
    monthlyRent: 1200,
    competitionLevel: 70,
    description: 'Expensive but lots of customers. High competition.',
  },
  {
    id: 'station',
    name: 'Near Station',
    dailyTraffic: [180, 280],
    monthlyRent: 900,
    competitionLevel: 50,
    description: 'Transit traffic, unpredictable. Good average flow.',
  },
  {
    id: 'industrial',
    name: 'Industrial Zone',
    dailyTraffic: [100, 160],
    monthlyRent: 350,
    competitionLevel: 15,
    description: 'Lunch peak only, dead in evenings. Cheapest rent.',
  },
];
