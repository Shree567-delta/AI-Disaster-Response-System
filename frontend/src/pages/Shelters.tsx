import React, { useState, useEffect } from "react";
import { Home, Users, Zap, Droplets, HeartPulse, Phone, MapPin, RefreshCw } from "lucide-react";
import { api } from "../services/api";

export default function Shelters() {
  const [shelters, setShelters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadShelters = async () => {
    setLoading(true);
    try {
      const res = await api.get("/shelters");
      if (res.data.success) {
        setShelters(res.data.data);
      }
    } catch {
      // Handled
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadShelters();
  }, []);

  const handleUpdateOccupancy = async (id: string, newCount: number) => {
    try {
      const res = await api.patch(`/shelters/${id}/occupancy`, {
        current_occupancy: Math.max(0, newCount),
      });
      if (res.data.success) {
        setShelters((prev) =>
          prev.map((s) => (s.id === id ? res.data.data : s))
        );
      }
    } catch {
      // Handled
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
              Displaced Civilian Relief
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-white">
            Shelters & Evacuation Centers
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Monitoring active occupant capacities, power generator status, and potable water reserves.
          </p>
        </div>

        <button
          onClick={loadShelters}
          className="self-start sm:self-auto rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition flex items-center gap-2"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          <span>Refresh Shelters</span>
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {shelters.map((shelter) => {
          const occPct = Math.round((shelter.current_occupancy / shelter.total_capacity) * 100);
          const isFull = occPct >= 90;

          return (
            <div
              key={shelter.id}
              className="rounded-xl border border-slate-800 bg-slate-950 p-5 shadow-xl flex flex-col justify-between space-y-4 hover:border-slate-700 transition"
            >
              <div>
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-sm font-semibold text-white">{shelter.name}</h3>
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                      isFull
                        ? "bg-red-500/10 text-red-400 border border-red-500/20"
                        : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                    }`}
                  >
                    {occPct}% Full
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-4">
                  <MapPin size={12} className="text-slate-500 shrink-0" />
                  <span className="truncate">{shelter.address}</span>
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5 mb-4">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Current Occupancy:</span>
                    <span className="font-bold text-white font-mono">
                      {shelter.current_occupancy} / {shelter.total_capacity} beds
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded bg-slate-800">
                    <div
                      className={`h-full rounded ${isFull ? "bg-red-500" : "bg-blue-500"}`}
                      style={{ width: `${Math.min(100, occPct)}%` }}
                    />
                  </div>
                </div>

                {/* Facilities Badges */}
                <div className="grid grid-cols-3 gap-2 text-[10px] pt-3 border-t border-slate-900">
                  <div className="flex items-center gap-1 text-slate-300">
                    <Zap size={12} className={shelter.has_power ? "text-amber-400" : "text-slate-600"} />
                    <span>{shelter.has_power ? "Generator" : "No Power"}</span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-300">
                    <Droplets size={12} className={shelter.has_clean_water ? "text-blue-400" : "text-slate-600"} />
                    <span>{shelter.has_clean_water ? "Clean Water" : "Water Low"}</span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-300">
                    <HeartPulse size={12} className={shelter.has_medical_facility ? "text-red-400" : "text-slate-600"} />
                    <span>{shelter.has_medical_facility ? "First Aid" : "No Med"}</span>
                  </div>
                </div>
              </div>

              {/* Adjust Occupancy */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-900 text-xs">
                <span className="text-slate-500 flex items-center gap-1">
                  <Phone size={11} />
                  <span>{shelter.contact_phone}</span>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleUpdateOccupancy(shelter.id, shelter.current_occupancy - 10)}
                    className="rounded bg-slate-900 border border-slate-800 px-2 py-0.5 text-slate-300 hover:bg-slate-800"
                  >
                    -10
                  </button>
                  <button
                    onClick={() => handleUpdateOccupancy(shelter.id, shelter.current_occupancy + 10)}
                    className="rounded bg-slate-900 border border-slate-800 px-2 py-0.5 text-slate-300 hover:bg-slate-800"
                  >
                    +10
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

