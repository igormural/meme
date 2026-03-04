import { useGameState } from '../hooks/useGameState';
import { formatMoneyExact } from '../utils/format';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

export function ReportsPanel() {
  const history = useGameState((s) => s.history);
  const outlets = useGameState((s) => s.outlets);

  const last30 = history.slice(-30);

  const chartData = last30.map((r) => ({
    day: r.day,
    Revenue: Math.round(r.revenue),
    Costs: Math.round(r.costs),
    Profit: Math.round(r.profit),
  }));

  // Weekly summary
  const last7 = history.slice(-7);
  const weekRevenue = last7.reduce((s, r) => s + r.revenue, 0);
  const weekCosts = last7.reduce((s, r) => s + r.costs, 0);
  const weekProfit = weekRevenue - weekCosts;
  const weekCustomers = last7.reduce((s, r) => s + r.customerCount, 0);
  const weekLost = last7.reduce((s, r) => s + r.customersLost, 0);

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
      <h3 className="text-white font-semibold mb-4">Reports</h3>

      {/* Weekly summary */}
      <div className="mb-4">
        <h4 className="text-gray-400 text-sm mb-2">Last 7 Days</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-gray-800 rounded-lg p-2 text-center">
            <div className="text-green-400 font-medium">
              {formatMoneyExact(weekRevenue)}
            </div>
            <div className="text-gray-500 text-xs">Revenue</div>
          </div>
          <div className="bg-gray-800 rounded-lg p-2 text-center">
            <div className="text-red-400 font-medium">
              {formatMoneyExact(weekCosts)}
            </div>
            <div className="text-gray-500 text-xs">Costs</div>
          </div>
          <div className="bg-gray-800 rounded-lg p-2 text-center">
            <div
              className={`font-medium ${weekProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}
            >
              {formatMoneyExact(weekProfit)}
            </div>
            <div className="text-gray-500 text-xs">Profit</div>
          </div>
          <div className="bg-gray-800 rounded-lg p-2 text-center">
            <div className="text-gray-300 font-medium">
              {weekCustomers}
              {weekLost > 0 && (
                <span className="text-red-400 text-xs ml-1">
                  (-{weekLost})
                </span>
              )}
            </div>
            <div className="text-gray-500 text-xs">Customers</div>
          </div>
        </div>
      </div>

      {/* Per-outlet breakdown */}
      {outlets.length > 1 && (
        <div className="mb-4">
          <h4 className="text-gray-400 text-sm mb-2">By Outlet (last 7 days)</h4>
          <div className="space-y-2">
            {outlets.map((o) => {
              const reports = last7.flatMap((r) =>
                r.outletReports.filter((x) => x.outletId === o.id)
              );
              const rev = reports.reduce((s, r) => s + r.revenue, 0);
              const cost = reports.reduce((s, r) => s + r.costs, 0);
              return (
                <div
                  key={o.id}
                  className="flex justify-between bg-gray-800 rounded-lg px-3 py-2 text-sm"
                >
                  <span className="text-gray-300">{o.location.name}</span>
                  <div className="flex gap-4">
                    <span className="text-green-400">
                      {formatMoneyExact(rev)}
                    </span>
                    <span className="text-red-400">
                      {formatMoneyExact(cost)}
                    </span>
                    <span
                      className={
                        rev - cost >= 0 ? 'text-green-400' : 'text-red-400'
                      }
                    >
                      {formatMoneyExact(rev - cost)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Chart */}
      {chartData.length > 1 && (
        <div>
          <h4 className="text-gray-400 text-sm mb-2">
            Last 30 Days — Profit Trend
          </h4>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis
                  dataKey="day"
                  stroke="#6b7280"
                  tick={{ fontSize: 10 }}
                />
                <YAxis stroke="#6b7280" tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line
                  type="monotone"
                  dataKey="Revenue"
                  stroke="#4ade80"
                  strokeWidth={1.5}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="Costs"
                  stroke="#f87171"
                  strokeWidth={1.5}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="Profit"
                  stroke="#60a5fa"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
