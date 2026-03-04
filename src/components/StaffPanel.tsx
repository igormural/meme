import { useGameState } from '../hooks/useGameState';
import { useEffect } from 'react';

export function StaffPanel() {
  const selectedOutletId = useGameState((s) => s.selectedOutletId);
  const outlets = useGameState((s) => s.outlets);
  const balance = useGameState((s) => s.balance);
  const candidates = useGameState((s) => s.candidates);
  const hireStaff = useGameState((s) => s.hireStaff);
  const fireStaff = useGameState((s) => s.fireStaff);
  const giveBonus = useGameState((s) => s.giveBonus);
  const refreshCandidates = useGameState((s) => s.refreshCandidates);

  const outlet = outlets.find((o) => o.id === selectedOutletId);

  useEffect(() => {
    if (candidates.length === 0) refreshCandidates();
  }, [candidates.length, refreshCandidates]);

  if (!outlet) return null;

  const maxStaff = 5;

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
      <h3 className="text-white font-semibold mb-3">
        Staff — {outlet.location.name}
      </h3>

      {/* Current staff */}
      {outlet.staff.length === 0 ? (
        <p className="text-gray-500 text-sm mb-3">
          No staff yet. You handle everything yourself (max 30 customers/day).
        </p>
      ) : (
        <div className="space-y-2 mb-4">
          {outlet.staff.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between bg-gray-800 rounded-lg px-3 py-2"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-white text-sm font-medium">
                    {s.name}
                  </span>
                  <span className="text-yellow-400 text-xs">
                    {'★'.repeat(s.skill)}
                    {'☆'.repeat(5 - s.skill)}
                  </span>
                  {s.isSick && (
                    <span className="text-red-400 text-xs">Sick ({s.sickDaysLeft}d)</span>
                  )}
                </div>
                <div className="flex gap-3 text-xs text-gray-500 mt-0.5">
                  <span>${s.salary}/mo</span>
                  <span>
                    Morale:{' '}
                    <span
                      className={
                        s.morale >= 60
                          ? 'text-green-400'
                          : s.morale >= 30
                            ? 'text-yellow-400'
                            : 'text-red-400'
                      }
                    >
                      {Math.round(s.morale)}%
                    </span>
                  </span>
                </div>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => giveBonus(outlet.id, s.id, 100)}
                  disabled={balance < 100}
                  className="text-xs px-2 py-1 rounded bg-green-900/40 text-green-400 hover:bg-green-900/60 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                >
                  Bonus $100
                </button>
                <button
                  onClick={() => fireStaff(outlet.id, s.id)}
                  className="text-xs px-2 py-1 rounded bg-red-900/40 text-red-400 hover:bg-red-900/60 cursor-pointer"
                >
                  Fire
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Hiring */}
      {outlet.staff.length < maxStaff && (
        <>
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-gray-400 text-sm font-medium">Candidates</h4>
            <button
              onClick={refreshCandidates}
              className="text-xs text-blue-400 hover:text-blue-300 cursor-pointer"
            >
              Refresh
            </button>
          </div>
          <div className="space-y-2">
            {candidates.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between bg-gray-800/50 rounded-lg px-3 py-2"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-300 text-sm">{c.name}</span>
                    <span className="text-yellow-400 text-xs">
                      {'★'.repeat(c.skill)}
                      {'☆'.repeat(5 - c.skill)}
                    </span>
                  </div>
                  <span className="text-gray-600 text-xs">
                    ${c.salary}/mo
                  </span>
                </div>
                <button
                  onClick={() => hireStaff(outlet.id, c)}
                  className="text-xs px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                >
                  Hire
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
