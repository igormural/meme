import { create } from 'zustand';
import type { GameState, NicheType, LocationConfig, Outlet, GameSpeed, Staff } from '../engine/GameState';
import { createInitialGameState } from '../engine/GameState';
import { getNicheConfig } from '../data/niches';
import { tick } from '../engine/TimeEngine';
import { calculatePurchaseCost } from '../engine/EconomyEngine';
import { generateCandidates } from '../engine/StaffEngine';

interface GameActions {
  // Setup
  selectNiche: (niche: NicheType) => void;
  selectLocation: (location: LocationConfig) => void;

  // Game control
  setSpeed: (speed: GameSpeed) => void;
  tickDay: () => void;

  // Player actions
  orderPurchase: (outletId: string, units: number) => void;
  setPrice: (outletId: string, multiplier: number) => void;
  hireStaff: (outletId: string, staff: Staff) => void;
  fireStaff: (outletId: string, staffId: string) => void;
  giveBonus: (outletId: string, staffId: string, amount: number) => void;
  repairEquipment: (outletId: string) => void;

  // New outlet
  openNewOutlet: (location: LocationConfig) => void;

  // Panels
  setActivePanel: (panel: string | null) => void;
  setSelectedOutlet: (outletId: string | null) => void;

  // Candidates
  candidates: Staff[];
  refreshCandidates: () => void;

  // Reset
  resetGame: () => void;
}

type GameStore = GameState & GameActions;

export const useGameState = create<GameStore>((set, get) => ({
  ...createInitialGameState(),
  candidates: [],

  selectNiche: (niche: NicheType) => {
    const config = getNicheConfig(niche);
    set({
      niche,
      nicheConfig: config,
      phase: 'location_selection',
    });
  },

  selectLocation: (location: LocationConfig) => {
    const state = get();
    const niche = state.nicheConfig!;

    const outlet: Outlet = {
      id: crypto.randomUUID(),
      location: { ...location },
      staff: [],
      inventory: Math.round(niche.startingInventoryCost / niche.costPerUnit),
      reputation: 50,
      priceMultiplier: 1.0,
      isOpen: true,
      daysSinceOpening: 0,
      equipmentCondition: 100,
      pendingOrder: null,
    };

    const totalCost = niche.startingEquipmentCost + niche.startingInventoryCost;

    set({
      outlets: [outlet],
      balance: state.balance - totalCost,
      phase: 'playing',
      day: 0,
      selectedOutletId: outlet.id,
      log: [
        {
          day: 0,
          message: `Started ${niche.name} at ${location.name}. Equipment: $${niche.startingEquipmentCost}, First stock: $${niche.startingInventoryCost}.`,
          type: 'success',
        },
      ],
    });
  },

  setSpeed: (speed: GameSpeed) => set({ gameSpeed: speed }),

  tickDay: () => {
    const state = get();
    if (state.gameOver || state.won || state.phase !== 'playing') return;
    const newState = tick(state);
    set({
      day: newState.day,
      balance: newState.balance,
      outlets: newState.outlets,
      history: newState.history,
      activeEvents: newState.activeEvents,
      gameOver: newState.gameOver,
      won: newState.won,
      log: newState.log,
      maxBalance: newState.maxBalance,
      totalRevenue: newState.totalRevenue,
      phase: newState.phase,
    });
  },

  orderPurchase: (outletId: string, units: number) => {
    const state = get();
    const niche = state.nicheConfig!;
    const cost = calculatePurchaseCost(units, niche, state.activeEvents);

    if (cost > state.balance) return;

    set({
      balance: Math.round((state.balance - cost) * 100) / 100,
      outlets: state.outlets.map((o) =>
        o.id === outletId ? { ...o, pendingOrder: (o.pendingOrder || 0) + units } : o
      ),
      log: [
        ...state.log,
        {
          day: state.day,
          message: `Ordered ${units} units for $${cost.toFixed(0)} (arriving tomorrow)`,
          type: 'info',
        },
      ].slice(-100),
    });
  },

  setPrice: (outletId: string, multiplier: number) => {
    const state = get();
    set({
      outlets: state.outlets.map((o) =>
        o.id === outletId
          ? { ...o, priceMultiplier: Math.round(multiplier * 100) / 100 }
          : o
      ),
    });
  },

  hireStaff: (outletId: string, staff: Staff) => {
    const state = get();
    set({
      outlets: state.outlets.map((o) =>
        o.id === outletId ? { ...o, staff: [...o.staff, staff] } : o
      ),
      candidates: state.candidates.filter((c) => c.id !== staff.id),
      log: [
        ...state.log,
        {
          day: state.day,
          message: `Hired ${staff.name} (skill ${staff.skill}★, $${staff.salary}/mo)`,
          type: 'success',
        },
      ].slice(-100),
    });
  },

  fireStaff: (outletId: string, staffId: string) => {
    const state = get();
    const outlet = state.outlets.find((o) => o.id === outletId);
    const worker = outlet?.staff.find((s) => s.id === staffId);
    set({
      outlets: state.outlets.map((o) =>
        o.id === outletId
          ? { ...o, staff: o.staff.filter((s) => s.id !== staffId) }
          : o
      ),
      log: [
        ...state.log,
        {
          day: state.day,
          message: `Fired ${worker?.name || 'worker'}`,
          type: 'warning',
        },
      ].slice(-100),
    });
  },

  giveBonus: (outletId: string, staffId: string, amount: number) => {
    const state = get();
    if (state.balance < amount) return;

    set({
      balance: state.balance - amount,
      outlets: state.outlets.map((o) =>
        o.id === outletId
          ? {
              ...o,
              staff: o.staff.map((s) =>
                s.id === staffId
                  ? { ...s, morale: Math.min(100, s.morale + amount / 5) }
                  : s
              ),
            }
          : o
      ),
      log: [
        ...state.log,
        {
          day: state.day,
          message: `Gave $${amount} bonus`,
          type: 'info',
        },
      ].slice(-100),
    });
  },

  repairEquipment: (outletId: string) => {
    const state = get();
    const repairCost = 150;
    if (state.balance < repairCost) return;

    // Remove capacity_multiplier events
    set({
      balance: state.balance - repairCost,
      activeEvents: state.activeEvents.filter(
        (e) => !e.effects.some((eff) => eff.type === 'capacity_multiplier')
      ),
      outlets: state.outlets.map((o) =>
        o.id === outletId ? { ...o, equipmentCondition: 100 } : o
      ),
      log: [
        ...state.log,
        {
          day: state.day,
          message: `Equipment repaired for $${repairCost}`,
          type: 'success',
        },
      ].slice(-100),
    });
  },

  openNewOutlet: (location: LocationConfig) => {
    const state = get();
    const niche = state.nicheConfig!;

    if (state.outlets.length >= 3) return;
    if (state.balance < niche.minBalanceForNewOutlet) return;

    const equipCost = niche.equipmentCostPerOutlet;
    const stockCost = niche.startingInventoryCost;
    const totalCost = equipCost + stockCost;

    if (state.balance < totalCost) return;

    const outlet: Outlet = {
      id: crypto.randomUUID(),
      location: { ...location },
      staff: [],
      inventory: Math.round(stockCost / niche.costPerUnit),
      reputation: 40,
      priceMultiplier: 1.0,
      isOpen: true,
      daysSinceOpening: 0,
      equipmentCondition: 100,
      pendingOrder: null,
    };

    set({
      outlets: [...state.outlets, outlet],
      balance: Math.round((state.balance - totalCost) * 100) / 100,
      selectedOutletId: outlet.id,
      log: [
        ...state.log,
        {
          day: state.day,
          message: `Opened new outlet at ${location.name}! Cost: $${totalCost}`,
          type: 'success',
        },
      ].slice(-100),
    });
  },

  setActivePanel: (panel: string | null) => set({ activePanel: panel }),
  setSelectedOutlet: (outletId: string | null) =>
    set({ selectedOutletId: outletId }),

  refreshCandidates: () => set({ candidates: generateCandidates(3) }),

  resetGame: () =>
    set({
      ...createInitialGameState(),
      candidates: [],
    }),
}));
