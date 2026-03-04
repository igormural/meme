import type { Outlet, DayReport } from '../engine/GameState';
import { useGameState } from '../hooks/useGameState';
import { formatMoney, formatPercent } from '../utils/format';

interface Props {
  outlet: Outlet;
}

export function OutletCard({ outlet }: Props) {
  const history = useGameState((s) => s.history);
  const nicheConfig = useGameState((s) => s.nicheConfig);
  const selectedOutletId = useGameState((s) => s.selectedOutletId);
  const setSelectedOutlet = useGameState((s) => s.setSelectedOutlet);

  const isSelected = selectedOutletId === outlet.id;

  const lastReport = history.length > 0 ? history[history.length - 1] : null;
  const outletReport = lastReport?.outletReports.find(
    (r) => r.outletId === outlet.id
  );

  const maxInventory = nicheConfig
    ? Math.round(nicheConfig.startingInventoryCost / nicheConfig.costPerUnit) * 3
    : 100;
  const inventoryPercent = Math.min(100, (outlet.inventory / maxInventory) * 100);

  return (
    <button
      onClick={() => setSelectedOutlet(outlet.id)}
      className={`w-full text-left rounded-xl p-4 border transition-all cursor-pointer ${
        isSelected
          ? 'bg-blue-950/40 border-blue-500'
          : 'bg-gray-900 border-gray-800 hover:border-gray-700'
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-white font-semibold">{outlet.location.name}</h3>
        <span className="text-gray-500 text-xs">
          Day {outlet.daysSinceOpening}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
        <div className="flex justify-between text-gray-500">
          <span>Revenue</span>
          <span className="text-green-400">
            {outletReport ? formatMoney(outletReport.revenue) : '-'}
          </span>
        </div>
        <div className="flex justify-between text-gray-500">
          <span>Customers</span>
          <span className="text-gray-300">
            {outletReport ? outletReport.customerCount : '-'}
          </span>
        </div>
        <div className="flex justify-between text-gray-500">
          <span>Inventory</span>
          <span
            className={
              inventoryPercent < 20
                ? 'text-red-400'
                : inventoryPercent < 50
                  ? 'text-yellow-400'
                  : 'text-gray-300'
            }
          >
            {outlet.inventory} ({formatPercent(inventoryPercent)})
          </span>
        </div>
        <div className="flex justify-between text-gray-500">
          <span>Staff</span>
          <span className="text-gray-300">{outlet.staff.length}</span>
        </div>
        <div className="flex justify-between text-gray-500">
          <span>Reputation</span>
          <span
            className={
              outlet.reputation >= 70
                ? 'text-green-400'
                : outlet.reputation >= 40
                  ? 'text-yellow-400'
                  : 'text-red-400'
            }
          >
            {Math.round(outlet.reputation)}
          </span>
        </div>
        <div className="flex justify-between text-gray-500">
          <span>Price</span>
          <span className="text-gray-300">
            x{outlet.priceMultiplier.toFixed(2)}
          </span>
        </div>
      </div>

      {outlet.pendingOrder && (
        <div className="mt-2 text-xs text-blue-400">
          Order pending: +{outlet.pendingOrder} units tomorrow
        </div>
      )}
    </button>
  );
}
