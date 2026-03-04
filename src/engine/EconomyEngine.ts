import type { GameState, Outlet, NicheConfig, ActiveEvent, DayReport, OutletDayReport, LogEntry } from './GameState';
import { simulateCustomers } from './CustomerEngine';
import { updateStaffDaily } from './StaffEngine';

function getCostMultiplier(events: ActiveEvent[]): number {
  let m = 1;
  for (const e of events) {
    for (const eff of e.effects) {
      if (eff.type === 'cost_multiplier') m *= eff.value;
    }
  }
  return m;
}

function getPurchaseDiscount(events: ActiveEvent[]): number {
  let m = 1;
  for (const e of events) {
    for (const eff of e.effects) {
      if (eff.type === 'purchase_discount') m *= eff.value;
    }
  }
  return m;
}

export function simulateDay(state: GameState): {
  newState: GameState;
  dayReport: DayReport;
} {
  const niche = state.nicheConfig!;
  const day = state.day + 1;
  const isMonthEnd = day % 30 === 0;
  const logs: LogEntry[] = [];
  let totalRevenue = 0;
  let totalCosts = 0;
  let totalCustomers = 0;
  let totalLost = 0;
  let totalWasted = 0;
  const outletReports: OutletDayReport[] = [];

  const costMult = getCostMultiplier(state.activeEvents);
  const purchaseDiscount = getPurchaseDiscount(state.activeEvents);

  let balance = state.balance;
  const updatedOutlets: Outlet[] = [];

  for (const outlet of state.outlets) {
    if (!outlet.isOpen) {
      updatedOutlets.push(outlet);
      continue;
    }

    let outletCosts = 0;
    let o = { ...outlet, daysSinceOpening: outlet.daysSinceOpening + 1 };

    // Deliver pending order
    if (o.pendingOrder !== null) {
      o.inventory += o.pendingOrder;
      logs.push({
        day,
        message: `Order arrived: +${o.pendingOrder} units at ${o.location.name}`,
        type: 'info',
      });
      o.pendingOrder = null;
    }

    // Simulate customers
    const customerResult = simulateCustomers(
      { ...state, day },
      o
    );

    o.inventory = Math.max(0, o.inventory - customerResult.inventoryUsed);
    totalRevenue += customerResult.revenue;
    totalCustomers += customerResult.actualCustomers;
    totalLost += customerResult.customersLost;

    // Spoilage
    const spoiled = Math.floor(o.inventory * niche.spoilageRate);
    if (spoiled > 0) {
      o.inventory -= spoiled;
      totalWasted += spoiled;
      const spoilageCost = spoiled * niche.costPerUnit * costMult;
      outletCosts += spoilageCost;
      logs.push({
        day,
        message: `${spoiled} units spoiled at ${o.location.name}`,
        type: 'warning',
      });
    }

    // Update reputation
    o.reputation = updateReputation(o, niche, customerResult.customersLost, customerResult.actualCustomers);

    // Staff update
    const staffResult = updateStaffDaily(
      o.staff,
      o,
      customerResult.actualCustomers,
      customerResult.maxCapacity
    );
    o.staff = staffResult.staff;
    for (const msg of staffResult.logs) {
      logs.push({ day, message: `${o.location.name}: ${msg}`, type: 'info' });
    }

    // Monthly costs
    if (isMonthEnd) {
      // Rent
      outletCosts += o.location.monthlyRent;
      logs.push({
        day,
        message: `Rent paid: $${o.location.monthlyRent} for ${o.location.name}`,
        type: 'warning',
      });

      // Salaries
      for (const staff of o.staff) {
        outletCosts += staff.salary;
      }
      const totalSalary = o.staff.reduce((s, w) => s + w.salary, 0);
      if (totalSalary > 0) {
        logs.push({
          day,
          message: `Salaries paid: $${totalSalary} at ${o.location.name}`,
          type: 'warning',
        });
      }

      // Equipment maintenance (3% of equipment cost)
      const maintenanceCost = Math.round(niche.equipmentCostPerOutlet * 0.03);
      outletCosts += maintenanceCost;
    }

    totalCosts += outletCosts;

    // Customer log
    if (customerResult.customersLost > 0) {
      logs.push({
        day,
        message: `${customerResult.customersLost} customers left ${o.location.name} (no stock/too expensive/full)`,
        type: 'danger',
      });
    }

    outletReports.push({
      outletId: o.id,
      revenue: customerResult.revenue,
      costs: outletCosts,
      customerCount: customerResult.actualCustomers,
      customersLost: customerResult.customersLost,
      inventoryWasted: spoiled,
    });

    updatedOutlets.push(o);
  }

  const profit = totalRevenue - totalCosts;
  balance += profit;

  // Check for fines from events (processed separately)
  for (const event of state.activeEvents) {
    for (const eff of event.effects) {
      if (eff.type === 'fine' && event.daysRemaining === event.daysRemaining) {
        // fines are applied once when event is created
      }
    }
  }

  const dayReport: DayReport = {
    day,
    revenue: Math.round(totalRevenue * 100) / 100,
    costs: Math.round(totalCosts * 100) / 100,
    profit: Math.round(profit * 100) / 100,
    customerCount: totalCustomers,
    customersLost: totalLost,
    inventoryWasted: totalWasted,
    events: state.activeEvents.map((e) => e.name),
    outletReports,
  };

  // Check game over / win
  const hasOpenOutlets = updatedOutlets.some((o) => o.isOpen);
  const hasInventory = updatedOutlets.some((o) => o.inventory > 0);
  const canAffordAnything = balance >= niche.costPerUnit;
  const gameOver = balance <= 0 && !hasInventory && (!hasOpenOutlets || !canAffordAnything);
  const won = balance >= 500_000;

  const newMaxBalance = Math.max(state.maxBalance, balance);

  return {
    newState: {
      ...state,
      day,
      balance: Math.round(balance * 100) / 100,
      outlets: updatedOutlets,
      history: [...state.history, dayReport].slice(-365),
      log: [...state.log, ...logs].slice(-100),
      gameOver,
      won,
      maxBalance: newMaxBalance,
      totalRevenue: state.totalRevenue + totalRevenue,
      phase: gameOver || won ? 'game_over' : state.phase,
    },
    dayReport,
  };
}

function updateReputation(
  outlet: Outlet,
  niche: NicheConfig,
  customersLost: number,
  customersServed: number
): number {
  let rep = outlet.reputation;

  // Positive: stable stock
  if (customersServed > 0 && customersLost === 0) {
    rep += 0.1;
  }

  // Positive: fair prices
  if (outlet.priceMultiplier <= 1.1) {
    rep += 0.05;
  }

  // Positive: skilled staff
  const avgSkill =
    outlet.staff.length > 0
      ? outlet.staff.reduce((s, w) => s + w.skill, 0) / outlet.staff.length
      : 0;
  if (avgSkill >= 3) {
    rep += 0.05;
  }

  // Passive growth
  rep += 0.02;

  // Negative: no stock
  rep -= customersLost * 0.5;

  // Negative: overpriced
  if (outlet.priceMultiplier > 1.2) {
    rep -= 0.1;
  }

  // Negative: low morale staff
  const avgMorale =
    outlet.staff.length > 0
      ? outlet.staff.reduce((s, w) => s + w.morale, 0) / outlet.staff.length
      : 100;
  if (avgMorale < 50) {
    rep -= 0.2;
  }

  void niche;
  return Math.max(0, Math.min(100, rep));
}

export function calculatePurchaseCost(
  units: number,
  niche: NicheConfig,
  events: ActiveEvent[]
): number {
  const costMult = getCostMultiplier(events);
  const discount = getPurchaseDiscount(events);
  return Math.round(units * niche.costPerUnit * costMult * discount * 100) / 100;
}
