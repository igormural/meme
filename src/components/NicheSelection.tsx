import { NICHES } from '../data/niches';
import { useGameState } from '../hooks/useGameState';
import type { NicheType } from '../engine/GameState';

const difficultyColors = {
  Easy: 'text-green-400 bg-green-400/10',
  Medium: 'text-yellow-400 bg-yellow-400/10',
  Hard: 'text-red-400 bg-red-400/10',
};

export function NicheSelection() {
  const selectNiche = useGameState((s) => s.selectNiche);

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <h1 className="text-5xl font-bold text-white text-center mb-2 tracking-tight">
          EMPIRE TYCOON
        </h1>
        <p className="text-gray-400 text-center mb-10 text-lg">
          Start with $500. Build an empire.
        </p>

        <h2 className="text-xl text-gray-300 text-center mb-6">
          Choose your niche
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {NICHES.map((niche) => (
            <button
              key={niche.type}
              onClick={() => selectNiche(niche.type as NicheType)}
              className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-left hover:border-blue-500 hover:bg-gray-900/80 transition-all group cursor-pointer"
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">{niche.emoji}</span>
                <div>
                  <h3 className="text-white text-lg font-semibold">
                    {niche.name}
                  </h3>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${difficultyColors[niche.difficulty]}`}
                  >
                    {niche.difficulty}
                  </span>
                </div>
              </div>

              <p className="text-gray-400 text-sm mb-4">{niche.description}</p>

              <div className="space-y-1 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Equipment</span>
                  <span className="text-gray-300">
                    ${niche.startingEquipmentCost}
                  </span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>First stock</span>
                  <span className="text-gray-300">
                    ${niche.startingInventoryCost}
                  </span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Avg check</span>
                  <span className="text-gray-300">
                    ${niche.averageCheck[0]}-${niche.averageCheck[1]}
                  </span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Fair price</span>
                  <span className="text-gray-300">${niche.fairPrice}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Spoilage</span>
                  <span className="text-gray-300">
                    {Math.round(niche.spoilageRate * 100)}%/day
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
