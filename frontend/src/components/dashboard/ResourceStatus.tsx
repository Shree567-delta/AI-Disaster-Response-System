import React, { useState, useEffect } from "react";
import { Droplets, Utensils, Pill, Truck, Shield, Box } from "lucide-react";
import { api } from "../../services/api";

function ResourceStatus() {
  const [resources, setResources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get("/resources");
        if (res.data.success) {
          setResources(res.data.data);
        }
      } catch {
        // Fallback
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const getIcon = (category: string) => {
    switch (category) {
      case "water":
        return Droplets;
      case "food":
        return Utensils;
      case "medical":
        return Pill;
      case "vehicle":
        return Truck;
      default:
        return Box;
    }
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-6 shadow-xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">
            Operational Relief Inventory
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Real-time warehouse stock balance across response depots
          </p>
        </div>
        <span className="rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs font-mono text-slate-400">
          Live Inventory
        </span>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="py-8 text-center text-xs text-slate-500">
            Reading relief warehouse telemetry...
          </div>
        ) : (
          resources.slice(0, 5).map((resource) => {
            const Icon = getIcon(resource.category);
            const percentage =
              resource.total_quantity > 0
                ? Math.round((resource.available_quantity / resource.total_quantity) * 100)
                : 0;

            const isWarning = percentage < 70;
            const barColor = isWarning ? "bg-amber-500" : "bg-emerald-500";
            const textColor = isWarning ? "text-amber-400" : "text-emerald-400";

            return (
              <div key={resource.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Icon size={14} className="text-slate-400" />
                    <span className="text-slate-200 font-medium">{resource.name}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 font-mono text-[11px]">
                      {resource.available_quantity} / {resource.total_quantity} {resource.unit}
                    </span>
                    <span className={`font-semibold ${textColor}`}>{percentage}%</span>
                  </div>
                </div>

                <div className="h-1.5 overflow-hidden rounded bg-slate-800">
                  <div
                    className={`h-full rounded ${barColor}`}
                    style={{ width: `${Math.min(100, percentage)}%` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default ResourceStatus;