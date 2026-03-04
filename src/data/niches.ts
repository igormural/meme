import type { NicheConfig } from '../engine/GameState';

export const NICHES: NicheConfig[] = [
  {
    type: 'street_food',
    name: 'Street Food',
    emoji: '🌮',
    difficulty: 'Easy',
    description: 'Fast turnover, low entry barrier. Food spoils quickly but margins are great.',
    startingEquipmentCost: 300,
    startingInventoryCost: 200,
    averageCheck: [5, 8],
    costPerUnit: 2.5,
    spoilageRate: 0.15,
    fairPrice: 6,
    elasticityFactor: 1.5,
    equipmentCostPerOutlet: 300,
    weatherSensitivity: 0.8,
    minBalanceForNewOutlet: 2000,
  },
  {
    type: 'coffee_shop',
    name: 'Coffee Shop',
    emoji: '☕',
    difficulty: 'Medium',
    description: 'Very high margins on coffee. Needs good location and builds loyalty over time.',
    startingEquipmentCost: 400,
    startingInventoryCost: 100,
    averageCheck: [4, 6],
    costPerUnit: 1.0,
    spoilageRate: 0.05,
    fairPrice: 5,
    elasticityFactor: 1.2,
    equipmentCostPerOutlet: 400,
    weatherSensitivity: 0.3,
    minBalanceForNewOutlet: 3000,
  },
  {
    type: 'mini_market',
    name: 'Mini Market',
    emoji: '🏪',
    difficulty: 'Hard',
    description: 'Stable traffic, thin margins. Complex inventory management is the challenge.',
    startingEquipmentCost: 450,
    startingInventoryCost: 50,
    averageCheck: [8, 15],
    costPerUnit: 8.0,
    spoilageRate: 0.03,
    fairPrice: 11,
    elasticityFactor: 0.8,
    equipmentCostPerOutlet: 450,
    weatherSensitivity: 0.1,
    minBalanceForNewOutlet: 5000,
  },
];

export function getNicheConfig(type: string): NicheConfig {
  const niche = NICHES.find((n) => n.type === type);
  if (!niche) throw new Error(`Unknown niche: ${type}`);
  return niche;
}
