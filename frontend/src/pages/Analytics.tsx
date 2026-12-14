import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { BarChart3, ShieldAlert, Package, Activity, RefreshCw } from "lucide-react";
import { api } from "../services/api";

export default function Analytics() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const res = await api.get("/analytics/overview");
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const priorityDistribution = data?.priority_distribution || [
    { name: "Critical", count: 2, color: "#ef4444" },
    { name: "High", count: 1, color: "#f97316" },
    { name: "Medium", count: 0, color: "#eab308" },
    { name: "Low", count: 0, color: "#22c55e" },
  ];

  const resourceHealth = data?.resource_health || [
    { name: "Rescue Boats", percentage: 86, available: 12, total: 14 },
    { name: "Drinking Water", percentage: 76, available: 1140, total: 1500 },
    { name: "Food Rations", percentage: 84, available: 1680, total: 2000 },
    { name: "Trauma Kits", percentage: 70, available: 84, total: 120 },
    { name: "Life Vests", percentage: 78, available: 390, total: 500 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-red-400">
              Operational Intelligence
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-white">
            Disaster Analytics & Response Metrics
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Real-time statistical distributions across emergency severity tiers and warehouse inventory burn rates.
          </p>
        </div>

        <button
          onClick={loadAnalytics}
          className="self-start sm:self-auto rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition flex items-center gap-2"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          <span>Refresh Analytics</span>
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Priority Distribution Chart */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-6 shadow-xl">
          <h2 className="text-base font-semibold text-white mb-1 flex items-center gap-2">
            <ShieldAlert size={18} className="text-red-500" />
            <span>Emergency Incident Priority Distribution</span>
          </h2>
          <p className="text-xs text-slate-500 mb-6">
            Classification breakdown derived from AI NLP triage engine
          </p>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#020617",
                    borderColor: "#334155",
                    borderRadius: "8px",
                    color: "#f8fafc",
                  }}
                />
                <Bar dataKey="count" fill="#ef4444" radius={[6, 6, 0, 0]}>
                  {priorityDistribution.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Warehouse Inventory Stock Health */}
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-6 shadow-xl">
          <h2 className="text-base font-semibold text-white mb-1 flex items-center gap-2">
            <Package size={18} className="text-emerald-500" />
            <span>Relief Inventory Availability Rates</span>
          </h2>
          <p className="text-xs text-slate-500 mb-6">
            Percentage of total stock ready for immediate field dispatch
          </p>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={resourceHealth} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" stroke="#64748b" fontSize={12} domain={[0, 100]} />
                <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={11} width={100} />
                <Tooltip
                  formatter={(val: any) => [`${val}% Available`, "Stock Rate"]}
                  contentStyle={{
                    backgroundColor: "#020617",
                    borderColor: "#334155",
                    borderRadius: "8px",
                    color: "#f8fafc",
                  }}
                />
                <Bar dataKey="percentage" fill="#10b981" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

