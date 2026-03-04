import type { EventEffectType, NicheType } from '../engine/GameState';

export interface EventTemplate {
  id: string;
  name: string;
  description: string;
  positive: boolean;
  effects: { type: EventEffectType; value: number }[];
  duration: number; // days, -1 = permanent
  probability: number; // base probability per day
  nicheRestriction?: NicheType; // only triggers for this niche
}

export const EVENT_TEMPLATES: EventTemplate[] = [
  // Positive events
  {
    id: 'blogger_review',
    name: 'Blogger Review',
    description: 'A popular blogger left a positive review! Traffic +50% for 3 days.',
    positive: true,
    effects: [{ type: 'traffic_multiplier', value: 1.5 }],
    duration: 3,
    probability: 0.03,
  },
  {
    id: 'festival',
    name: 'Festival Nearby',
    description: 'A festival is happening nearby! Traffic +100% for 2 days.',
    positive: true,
    effects: [{ type: 'traffic_multiplier', value: 2.0 }],
    duration: 2,
    probability: 0.02,
  },
  {
    id: 'competitor_closed',
    name: 'Competitor Closed',
    description: 'A nearby competitor has closed down! Competition -30%.',
    positive: true,
    effects: [{ type: 'competition_change', value: -30 }],
    duration: -1,
    probability: 0.01,
  },
  {
    id: 'bulk_discount',
    name: 'Bulk Discount',
    description: 'Supplier offers a 20% discount on next purchase!',
    positive: true,
    effects: [{ type: 'purchase_discount', value: 0.8 }],
    duration: 3,
    probability: 0.02,
  },
  // Negative events
  {
    id: 'health_inspection',
    name: 'Health Inspection',
    description: 'Health inspection! $200 fine.',
    positive: false,
    effects: [{ type: 'fine', value: 200 }],
    duration: 0,
    probability: 0.02,
  },
  {
    id: 'equipment_breakdown',
    name: 'Equipment Breakdown',
    description: 'Equipment broke down! Capacity -50% until repaired ($150).',
    positive: false,
    effects: [{ type: 'capacity_multiplier', value: 0.5 }],
    duration: 30,
    probability: 0.02,
  },
  {
    id: 'new_competitor',
    name: 'New Competitor',
    description: 'A new competitor opened nearby! Competition +20%.',
    positive: false,
    effects: [{ type: 'competition_change', value: 20 }],
    duration: -1,
    probability: 0.015,
  },
  {
    id: 'rainy_week',
    name: 'Rainy Week',
    description: 'Heavy rain all week! Traffic -40% for street food.',
    positive: false,
    effects: [{ type: 'traffic_multiplier', value: 0.6 }],
    duration: 6,
    probability: 0.03,
    nicheRestriction: 'street_food',
  },
  {
    id: 'worker_sick',
    name: 'Worker Got Sick',
    description: 'One of your workers called in sick for a few days.',
    positive: false,
    effects: [{ type: 'sick_worker', value: 1 }],
    duration: 0,
    probability: 0.03,
  },
  {
    id: 'price_hike',
    name: 'Supply Price Increase',
    description: 'Supplier prices went up 15% for the next month!',
    positive: false,
    effects: [{ type: 'cost_multiplier', value: 1.15 }],
    duration: 30,
    probability: 0.02,
  },
];
