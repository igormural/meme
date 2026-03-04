import type { GameState, Outlet, NicheConfig, ActiveEvent } from './GameState';
import { randomInRange } from '../utils/random';
import { isWeekend } from '../utils/format';

export interface CustomerResult {
  potentialCustomers: number;
  actualCustomers: number;
  customersLost: number;
  revenue: number;
  inventoryUsed: number;
  maxCapacity: number;
}

function getWeatherModifier(niche: NicheConfig): number {
  const base = randomInRange(0.7, 1.2);
  return 1 + (base - 1) * niche.weatherSensitivity;
}

function getDayModifier(day: number, _niche: NicheConfig): number {
  return isWeekend(day) ? randomInRange(1.0, 1.3) : randomInRange(0.7, 1.0);
}

function getReputationModifier(reputation: number): number {
  return 0.5 + (reputation / 100) * 1.0;
}

function getCompetitionModifier(competitionLevel: number): number {
  return 1.0 - competitionLevel / 200;
}

function getMaxCapacity(outlet: Outlet): number {
  const selfCapacity = outlet.staff.length === 0 ? 30 : 0;
  const staffCapacity = outlet.staff
    .filter((s) => !s.isSick)
    .reduce((sum, s) => sum + s.skill * 15, 0);
  return selfCapacity + staffCapacity;
}

function getEventTrafficMultiplier(events: ActiveEvent[]): number {
  let multiplier = 1;
  for (const event of events) {
    for (const effect of event.effects) {
      if (effect.type === 'traffic_multiplier') {
        multiplier *= effect.value;
      }
    }
  }
  return multiplier;
}

function getEventCapacityMultiplier(events: ActiveEvent[]): number {
  let multiplier = 1;
  for (const event of events) {
    for (const effect of event.effects) {
      if (effect.type === 'capacity_multiplier') {
        multiplier *= effect.value;
      }
    }
  }
  return multiplier;
}

export function simulateCustomers(
  state: GameState,
  outlet: Outlet
): CustomerResult {
  const niche = state.nicheConfig!;

  const baseTraffic = randomInRange(
    outlet.location.dailyTraffic[0],
    outlet.location.dailyTraffic[1]
  );
  const weatherMod = getWeatherModifier(niche);
  const dayMod = getDayModifier(state.day, niche);
  const repMod = getReputationModifier(outlet.reputation);
  const compMod = getCompetitionModifier(outlet.location.competitionLevel);
  const eventTrafficMod = getEventTrafficMultiplier(state.activeEvents);

  const potentialCustomers = Math.round(
    baseTraffic * weatherMod * dayMod * repMod * compMod * eventTrafficMod
  );

  const actualPrice = niche.fairPrice * outlet.priceMultiplier;
  const priceElasticity = Math.max(
    0,
    1 -
      ((actualPrice - niche.fairPrice) / niche.fairPrice) *
        niche.elasticityFactor
  );

  const wantToBuy = Math.round(potentialCustomers * priceElasticity);

  const rawCapacity = getMaxCapacity(outlet);
  const eventCapMod = getEventCapacityMultiplier(state.activeEvents);
  const maxCapacity = Math.round(rawCapacity * eventCapMod);

  const canServe = Math.min(wantToBuy, maxCapacity);
  const canBuy = Math.min(canServe, outlet.inventory);
  const actualCustomers = canBuy;

  const customersLost = Math.max(0, wantToBuy - actualCustomers);

  const avgCheck = randomInRange(niche.averageCheck[0], niche.averageCheck[1]);
  const revenue = actualCustomers * avgCheck * outlet.priceMultiplier;

  return {
    potentialCustomers,
    actualCustomers,
    customersLost,
    revenue: Math.round(revenue * 100) / 100,
    inventoryUsed: actualCustomers,
    maxCapacity,
  };
}
