import { useGameState } from '../hooks/useGameState';
import { useGameLoop } from '../hooks/useGameLoop';
import { formatMoney, formatMoneyExact, formatDay } from '../utils/format';
import { OutletCard } from './OutletCard';
import { PurchasePanel } from './PurchasePanel';
import { PricingPanel } from './PricingPanel';
import { StaffPanel } from './StaffPanel';
import { ReportsPanel } from './ReportsPanel';
import { EventNotification } from './EventNotification';
import { NewOutletModal } from './NewOutletModal';
import type { GameSpeed } from '../engine/GameState';

const SPEED_BUTTONS: { speed: GameSpeed; label: string }[] = [
  { speed: 0, label: '⏸' },
  { speed: 1, label: '1x' },
  { speed: 2, label: '2x' },
  { speed: 5, label: '5x' },
];

const PANELS: { id: string; label: string }[] = [
  { id: 'purchase', label: 'Purchase' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'staff', label: 'Staff' },
  { id: 'new_outlet', label: 'New Outlet' },
  { id: 'reports', label: 'Reports' },
];

export function Dashboard() {
  useGameLoop();

  const day = useGameState((s) => s.day);
  const balance = useGameState((s) => s.balance);
  const gameSpeed = useGameState((s) => s.gameSpeed);
  const setSpeed = useGameState((s) => s.setSpeed);
  const outlets = useGameState((s) => s.outlets);
  const history = useGameState((s) => s.history);
  const activePanel = useGameState((s) => s.activePanel);
  const setActivePanel = useGameState((s) => s.setActivePanel);
  const nicheConfig = useGameState((s) => s.nicheConfig);
  const log = useGameState((s) => s.log);
  const activeEvents = useGameState((s) => s.activeEvents);
  const repairEquipment = useGameState((s) => s.repairEquipment);
  const selectedOutletId = useGameState((s) => s.selectedOutletId);

  const lastReport = history.length > 0 ? history[history.length - 1] : null;
  const todayProfit = lastReport?.profit || 0;

  const hasEquipmentBreakdown = activeEvents.some((e) =>
    e.effects.some((eff) => eff.type === 'capacity_multiplier')
  );

  const recentLogs = log.slice(-8).reverse();

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-bold tracking-tight">
              {nicheConfig?.emoji} EMPIRE TYCOON
            </h1>
            <span className="text-gray-500 text-sm">{formatDay(day)}</span>
          </div>
          <div className="flex items-center gap-1">
            {SPEED_BUTTONS.map(({ speed, label }) => (
              <button
                key={speed}
                onClick={() => setSpeed(speed)}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors cursor-pointer ${
                  gameSpeed === speed
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-4">
        {/* Top stats */}
        <div className="flex items-center gap-6 mb-4">
          <div>
            <span className="text-gray-500 text-sm">Balance</span>
            <div
              className={`text-2xl font-bold ${balance > 0 ? 'text-white' : 'text-red-400'}`}
            >
              {formatMoneyExact(balance)}
            </div>
          </div>
          <div>
            <span className="text-gray-500 text-sm">Today's Profit</span>
            <div
              className={`text-lg font-semibold ${todayProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}
            >
              {todayProfit >= 0 ? '+' : ''}
              {formatMoney(todayProfit)}
            </div>
          </div>
          <div>
            <span className="text-gray-500 text-sm">Outlets</span>
            <div className="text-lg text-gray-300">{outlets.length}/3</div>
          </div>
        </div>

        {/* Events */}
        {activeEvents.length > 0 && (
          <div className="mb-4">
            <EventNotification />
          </div>
        )}

        {/* Equipment repair button */}
        {hasEquipmentBreakdown && (
          <div className="mb-4">
            <button
              onClick={() => {
                if (selectedOutletId) repairEquipment(selectedOutletId);
              }}
              className="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-orange-700 cursor-pointer"
            >
              Repair Equipment — $150
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left: Outlets */}
          <div className="lg:col-span-1 space-y-3">
            <h2 className="text-gray-400 text-sm font-medium">Your Outlets</h2>
            {outlets.map((outlet) => (
              <OutletCard key={outlet.id} outlet={outlet} />
            ))}
          </div>

          {/* Center: Active panel */}
          <div className="lg:col-span-2 space-y-4">
            {/* Panel buttons */}
            <div className="flex flex-wrap gap-2">
              {PANELS.map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() =>
                    setActivePanel(activePanel === id ? null : id)
                  }
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    activePanel === id
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Panel content */}
            {activePanel === 'purchase' && <PurchasePanel />}
            {activePanel === 'pricing' && <PricingPanel />}
            {activePanel === 'staff' && <StaffPanel />}
            {activePanel === 'new_outlet' && <NewOutletModal />}
            {activePanel === 'reports' && <ReportsPanel />}

            {/* Log */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
              <h3 className="text-gray-400 text-sm font-medium mb-2">
                Event Log
              </h3>
              <div className="space-y-1 max-h-48 overflow-y-auto">
                {recentLogs.length === 0 ? (
                  <p className="text-gray-600 text-sm">
                    Game just started. Events will appear here.
                  </p>
                ) : (
                  recentLogs.map((entry, i) => (
                    <div key={i} className="flex gap-2 text-sm">
                      <span className="text-gray-600 shrink-0">
                        D{entry.day}
                      </span>
                      <span
                        className={
                          entry.type === 'success'
                            ? 'text-green-400'
                            : entry.type === 'danger'
                              ? 'text-red-400'
                              : entry.type === 'warning'
                                ? 'text-yellow-400'
                                : 'text-gray-400'
                        }
                      >
                        {entry.message}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
