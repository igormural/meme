export type NicheType = 'street_food' | 'coffee_shop' | 'mini_market';
export type GameSpeed = 0 | 1 | 2 | 5;

export interface Staff {
  id: string;
  name: string;
  skill: number;        // 1-5
  salary: number;       // $/month
  morale: number;       // 0-100
  reliability: number;  // 0-1
  daysEmployed: number;
  isSick: boolean;
  sickDaysLeft: number;
}

export interface LocationConfig {
  id: string;
  name: string;
  dailyTraffic: [number, number]; // [min, max]
  monthlyRent: number;
  competitionLevel: number;       // 0-100
  description: string;
}

export interface Outlet {
  id: string;
  location: LocationConfig;
  staff: Staff[];
  inventory: number;
  reputation: number;       // 0-100
  priceMultiplier: number;  // 1.0 = fair price
  isOpen: boolean;
  daysSinceOpening: number;
  equipmentCondition: number; // 0-100, 100 = perfect
  pendingOrder: number | null; // units arriving tomorrow
}

export interface DayReport {
  day: number;
  revenue: number;
  costs: number;
  profit: number;
  customerCount: number;
  customersLost: number;
  inventoryWasted: number;
  events: string[];
  outletReports: OutletDayReport[];
}

export interface OutletDayReport {
  outletId: string;
  revenue: number;
  costs: number;
  customerCount: number;
  customersLost: number;
  inventoryWasted: number;
}

export type EventEffectType =
  | 'traffic_multiplier'
  | 'competition_change'
  | 'cost_multiplier'
  | 'fine'
  | 'capacity_multiplier'
  | 'close_outlet'
  | 'sick_worker'
  | 'purchase_discount';

export interface EventEffect {
  type: EventEffectType;
  value: number;
  outletId?: string;
  staffId?: string;
}

export interface ActiveEvent {
  id: string;
  eventTemplateId: string;
  name: string;
  description: string;
  effects: EventEffect[];
  daysRemaining: number; // -1 = permanent
}

export interface NicheConfig {
  type: NicheType;
  name: string;
  emoji: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  description: string;
  startingEquipmentCost: number;
  startingInventoryCost: number;
  averageCheck: [number, number];
  costPerUnit: number;
  spoilageRate: number;
  fairPrice: number;
  elasticityFactor: number;
  equipmentCostPerOutlet: number;
  weatherSensitivity: number;
  minBalanceForNewOutlet: number;
}

export interface LogEntry {
  day: number;
  message: string;
  type: 'info' | 'warning' | 'success' | 'danger';
}

export interface GameState {
  phase: 'niche_selection' | 'location_selection' | 'playing' | 'game_over';
  day: number;
  balance: number;
  niche: NicheType | null;
  nicheConfig: NicheConfig | null;
  outlets: Outlet[];
  history: DayReport[];
  activeEvents: ActiveEvent[];
  gameSpeed: GameSpeed;
  gameOver: boolean;
  won: boolean;
  log: LogEntry[];
  maxBalance: number;
  totalRevenue: number;
  activePanel: string | null;
  selectedOutletId: string | null;
}

export function createInitialGameState(): GameState {
  return {
    phase: 'niche_selection',
    day: 0,
    balance: 500,
    niche: null,
    nicheConfig: null,
    outlets: [],
    history: [],
    activeEvents: [],
    gameSpeed: 1,
    gameOver: false,
    won: false,
    log: [],
    maxBalance: 500,
    totalRevenue: 0,
    activePanel: null,
    selectedOutletId: null,
  };
}
