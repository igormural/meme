import { LOCATIONS } from '../data/locations';
import { useGameState } from '../hooks/useGameState';
import type { LocationConfig } from '../engine/GameState';

export function LocationSelection() {
  const selectLocation = useGameState((s) => s.selectLocation);
  const nicheConfig = useGameState((s) => s.nicheConfig);

  if (!nicheConfig) return null;

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <h1 className="text-3xl font-bold text-white text-center mb-2">
          {nicheConfig.emoji} {nicheConfig.name}
        </h1>
        <p className="text-gray-400 text-center mb-8">
          Choose a location for your first outlet
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {LOCATIONS.map((loc: LocationConfig) => (
            <button
              key={loc.id}
              onClick={() => selectLocation(loc)}
              className="bg-gray-900 border border-gray-800 rounded-xl p-5 text-left hover:border-blue-500 transition-all cursor-pointer"
            >
              <h3 className="text-white font-semibold text-lg mb-1">
                {loc.name}
              </h3>
              <p className="text-gray-500 text-sm mb-3">{loc.description}</p>

              <div className="space-y-1 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Daily traffic</span>
                  <span className="text-gray-300">
                    {loc.dailyTraffic[0]}-{loc.dailyTraffic[1]}
                  </span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Rent/month</span>
                  <span className="text-gray-300">${loc.monthlyRent}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Competition</span>
                  <span
                    className={
                      loc.competitionLevel > 50
                        ? 'text-red-400'
                        : loc.competitionLevel > 30
                          ? 'text-yellow-400'
                          : 'text-green-400'
                    }
                  >
                    {loc.competitionLevel > 50
                      ? 'High'
                      : loc.competitionLevel > 30
                        ? 'Medium'
                        : 'Low'}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>

        <p className="text-gray-600 text-center mt-6 text-sm">
          Budget: ${nicheConfig.startingEquipmentCost} equipment + $
          {nicheConfig.startingInventoryCost} stock = $
          {nicheConfig.startingEquipmentCost + nicheConfig.startingInventoryCost}{' '}
          total
        </p>
      </div>
    </div>
  );
}
