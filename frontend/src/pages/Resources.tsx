import React, { useState, useEffect } from "react";
import { Package, Droplets, Utensils, Pill, Truck, Plus, RefreshCw, Box } from "lucide-react";
import { api } from "../services/api";

export default function Resources() {
  const [resources, setResources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const loadResources = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/resources${selectedCategory !== "All" ? `?category=${selectedCategory}` : ""}`);
      if (res.data.success) {
        setResources(res.data.data);
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResources();
  }, [selectedCategory]);

  const handleUpdateStock = async (id: string, newAvailable: number) => {
    try {
      const res = await api.patch(`/resources/${id}`, {
        available_quantity: Math.max(0, newAvailable),
      });
      if (res.data.success) {
        setResources((prev) =>
          prev.map((r) => (r.id === id ? res.data.data : r))
        );
      }
    } catch {
      // Handled
    }
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case "vehicle":
        return Truck;
      case "water":
        return Droplets;
      case "food":
        return Utensils;
      case "medical":
        return Pill;
      default:
        return Box;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Warehouse Governance
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-white">
            Emergency Relief Inventory & Supply Depots
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Real-time stock balance of aquatic rescue craft, potable water, medical trauma gear, and life vests.
          </p>
        </div>

        <button
          onClick={loadResources}
          className="self-start sm:self-auto rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition flex items-center gap-2"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          <span>Sync Warehouse Stock</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {["All", "vehicle", "water", "food", "medical", "equipment"].map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium capitalize transition ${
              selectedCategory === cat
                ? "bg-red-600 text-white"
                : "border border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Resource Inventory Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {resources.map((item) => {
          const Icon = getCategoryIcon(item.category);
          const pct = Math.round((item.available_quantity / item.total_quantity) * 100);
          const isLow = pct < 50;

          return (
            <div
              key={item.id}
              className="rounded-xl border border-slate-800 bg-slate-950 p-5 shadow-xl flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="rounded-lg bg-slate-900 border border-slate-800 p-2.5 text-slate-300">
                      <Icon size={18} className="text-red-400" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">{item.name}</h3>
                      <span className="text-[11px] font-mono text-slate-500 uppercase">{item.category}</span>
                    </div>
                  </div>
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                      isLow ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    }`}
                  >
                    {pct}% Avail
                  </span>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Available Balance:</span>
                    <span className="font-bold text-white">
                      {item.available_quantity} / {item.total_quantity} {item.unit}
                    </span>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded bg-slate-800">
                    <div
                      className={`h-full rounded ${isLow ? "bg-red-500" : "bg-emerald-500"}`}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>

                <div className="mt-3 text-xs text-slate-500">
                  <span>Storage Hub: </span>
                  <span className="text-slate-400">{item.storage_location_name}</span>
                </div>
              </div>

              {/* Adjust Stock Controls */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-900 text-xs">
                <span className="text-slate-500">Manual Depot Adjustment:</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleUpdateStock(item.id, item.available_quantity - 5)}
                    className="rounded bg-slate-900 border border-slate-800 px-2 py-1 text-slate-300 hover:bg-slate-800"
                  >
                    -5
                  </button>
                  <button
                    onClick={() => handleUpdateStock(item.id, item.available_quantity + 5)}
                    className="rounded bg-slate-900 border border-slate-800 px-2 py-1 text-slate-300 hover:bg-slate-800"
                  >
                    +5
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

