import { useState } from 'react';
import { useGameState } from '../hooks/useGameState';
import { calculatePurchaseCost } from '../engine/EconomyEngine';

export function PurchasePanel() {
  const selectedOutletId = useGameState((s) => s.selectedOutletId);
  const outlets = useGameState((s) => s.outlets);
  const balance = useGameState((s) => s.balance);
  const nicheConfig = useGameState((s) => s.nicheConfig);
  const activeEvents = useGameState((s) => s.activeEvents);
  const orderPurchase = useGameState((s) => s.orderPurchase);
  const history = useGameState((s) => s.history);

  const [units, setUnits] = useState(20);

  const outlet = outlets.find((o) => o.id === selectedOutletId);
  if (!outlet || !nicheConfig) return null;

  const cost = calculatePurchaseCost(units, nicheConfig, activeEvents);
  const canAfford = cost <= balance;

  // Calculate avg daily usage from last 7 days
  const recentReports = history.slice(-7);
  const avgDailyUsage =
    recentReports.length > 0
      ? recentReports.reduce((sum, r) => {
          const or = r.outletReports.find((x) => x.outletId === outlet.id);
          return sum + (or?.customerCount || 0);
        }, 0) / recentReports.length
      : 15;

  const daysOfStock =
    avgDailyUsage > 0
      ? Math.round(outlet.inventory / avgDailyUsage)
      : outlet.inventory > 0
        ? 99
        : 0;

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
      <h3 className="text-white font-semibold mb-3">
        Purchase Stock — {outlet.location.name}
      </h3>

      <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
        <div className="text-gray-500">
          Current stock{' '}
          <span className="text-gray-300">{outlet.inventory} units</span>
        </div>
        <div className="text-gray-500">
          Avg usage/day{' '}
          <span className="text-gray-300">{Math.round(avgDailyUsage)}</span>
        </div>
        <div className="text-gray-500">
          Days of stock{' '}
          <span
            className={
              daysOfStock < 2
                ? 'text-red-400'
                : daysOfStock < 5
                  ? 'text-yellow-400'
                  : 'text-green-400'
            }
          >
            ~{daysOfStock}
          </span>
        </div>
        <div className="text-gray-500">
          Cost/unit{' '}
          <span className="text-gray-300">
            ${nicheConfig.costPerUnit.toFixed(1)}
          </span>
        </div>
      </div>

      <div className="mb-4">
        <label className="text-gray-400 text-sm block mb-1">
          Order quantity
        </label>
        <input
          type="range"
          min={5}
          max={200}
          step={5}
          value={units}
          onChange={(e) => setUnits(Number(e.target.value))}
          className="w-full accent-blue-500"
        />
        <div className="flex justify-between text-sm mt-1">
          <span className="text-gray-400">{units} units</span>
          <span className={canAfford ? 'text-gray-300' : 'text-red-400'}>
            ${cost.toFixed(0)}
          </span>
        </div>
      </div>

      <button
        onClick={() => {
          if (canAfford) orderPurchase(outlet.id, units);
        }}
        disabled={!canAfford}
        className={`w-full py-2 rounded-lg font-medium transition-colors ${
          canAfford
            ? 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer'
            : 'bg-gray-800 text-gray-600 cursor-not-allowed'
        }`}
      >
        {canAfford ? `Order ${units} units — $${cost.toFixed(0)}` : "Can't afford"}
      </button>

      <p className="text-gray-600 text-xs mt-2">Arrives tomorrow</p>
    </div>
  );
}
