import { useGameState } from '../hooks/useGameState';
import { formatMoneyExact } from '../utils/format';

export function GameOver() {
  const won = useGameState((s) => s.won);
  const day = useGameState((s) => s.day);
  const maxBalance = useGameState((s) => s.maxBalance);
  const totalRevenue = useGameState((s) => s.totalRevenue);
  const outlets = useGameState((s) => s.outlets);
  const nicheConfig = useGameState((s) => s.nicheConfig);
  const resetGame = useGameState((s) => s.resetGame);

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        {won ? (
          <>
            <div className="text-6xl mb-4">🏆</div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Congratulations!
            </h1>
            <p className="text-gray-400 mb-6">
              You built a {nicheConfig?.name} empire with {outlets.length}{' '}
              outlet{outlets.length !== 1 ? 's' : ''}! In the next version —
              franchise and going global!
            </p>
          </>
        ) : (
          <>
            <div className="text-6xl mb-4">💸</div>
            <h1 className="text-3xl font-bold text-red-400 mb-2">
              Bankrupt!
            </h1>
            <p className="text-gray-400 mb-6">
              Your {nicheConfig?.name} business ran out of money. Better luck
              next time!
            </p>
          </>
        )}

        <div className="bg-gray-900 rounded-xl p-4 mb-6 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Days survived</span>
            <span className="text-white">{day}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Max balance</span>
            <span className="text-green-400">{formatMoneyExact(maxBalance)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Total revenue</span>
            <span className="text-white">
              {formatMoneyExact(totalRevenue)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Outlets opened</span>
            <span className="text-white">{outlets.length}</span>
          </div>
        </div>

        <button
          onClick={resetGame}
          className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors cursor-pointer"
        >
          Play Again
        </button>
      </div>
    </div>
  );
}
