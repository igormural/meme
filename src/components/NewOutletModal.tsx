import { LOCATIONS } from '../data/locations';
import { useGameState } from '../hooks/useGameState';

export function NewOutletModal() {
  const outlets = useGameState((s) => s.outlets);
  const balance = useGameState((s) => s.balance);
  const nicheConfig = useGameState((s) => s.nicheConfig);
  const openNewOutlet = useGameState((s) => s.openNewOutlet);
  const setActivePanel = useGameState((s) => s.setActivePanel);

  if (!nicheConfig) return null;

  const usedLocationIds = outlets.map((o) => o.location.id);
  const availableLocations = LOCATIONS.filter(
    (l) => !usedLocationIds.includes(l.id)
  );
  const totalCost =
    nicheConfig.equipmentCostPerOutlet + nicheConfig.startingInventoryCost;
  const canAffordNewOutlet =
    balance >= nicheConfig.minBalanceForNewOutlet && balance >= totalCost;

  if (outlets.length >= 3) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
        <h3 className="text-white font-semibold mb-2">New Outlet</h3>
        <p className="text-gray-500 text-sm">
          Maximum 3 outlets in v0.1. You've reached the limit!
        </p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
      <h3 className="text-white font-semibold mb-2">Open New Outlet</h3>
      <p className="text-gray-500 text-sm mb-3">
        Cost: ${totalCost} (equipment + first stock). Min balance: $
        {nicheConfig.minBalanceForNewOutlet}
      </p>

      {!canAffordNewOutlet && (
        <p className="text-red-400 text-sm mb-3">
          Not enough balance. You need at least $
          {Math.max(nicheConfig.minBalanceForNewOutlet, totalCost)}.
        </p>
      )}

      <div className="space-y-2">
        {availableLocations.map((loc) => (
          <button
            key={loc.id}
            disabled={!canAffordNewOutlet}
            onClick={() => {
              openNewOutlet(loc);
              setActivePanel(null);
            }}
            className={`w-full text-left flex justify-between items-center rounded-lg px-3 py-2 border transition-colors ${
              canAffordNewOutlet
                ? 'bg-gray-800 border-gray-700 hover:border-blue-500 cursor-pointer'
                : 'bg-gray-800/50 border-gray-800 opacity-50 cursor-not-allowed'
            }`}
          >
            <div>
              <div className="text-gray-200 text-sm font-medium">
                {loc.name}
              </div>
              <div className="text-gray-500 text-xs">{loc.description}</div>
            </div>
            <div className="text-right text-xs text-gray-500">
              <div>
                {loc.dailyTraffic[0]}-{loc.dailyTraffic[1]}/day
              </div>
              <div>${loc.monthlyRent}/mo</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
