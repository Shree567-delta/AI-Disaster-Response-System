import React, { useState, useEffect } from "react";
import { Hospital, Bed, Activity, Phone, MapPin, RefreshCw } from "lucide-react";
import { api } from "../services/api";

export default function Hospitals() {
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHospitals = async () => {
    setLoading(true);
    try {
      const res = await api.get("/hospitals");
      if (res.data.success) {
        setHospitals(res.data.data);
      }
    } catch {
      // Handled
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHospitals();
  }, []);

  const handleUpdateBeds = async (id: string, newBeds: number) => {
    try {
      const res = await api.patch(`/hospitals/${id}/beds`, {
        available_beds: Math.max(0, newBeds),
      });
      if (res.data.success) {
        setHospitals((prev) =>
          prev.map((h) => (h.id === id ? res.data.data : h))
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
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-red-400">
              Trauma & Emergency Care
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-white">
            Hospital Networks & ICU Bed Availability
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Real-time emergency department surge capacity, trauma units, and ICU availability for casualties.
          </p>
        </div>

        <button
          onClick={loadHospitals}
          className="self-start sm:self-auto rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition flex items-center gap-2"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          <span>Refresh Beds</span>
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {hospitals.map((hospital) => {
          const availPct = Math.round((hospital.available_beds / hospital.total_beds) * 100);
          const isCritical = availPct < 15;

          return (
            <div
              key={hospital.id}
              className="rounded-xl border border-slate-800 bg-slate-950 p-5 shadow-xl flex flex-col justify-between space-y-4 hover:border-slate-700 transition"
            >
              <div>
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-sm font-semibold text-white">{hospital.name}</h3>
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                      isCritical
                        ? "bg-red-500/10 text-red-400 border border-red-500/20"
                        : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    }`}
                  >
                    {availPct}% Avail
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-4">
                  <MapPin size={12} className="text-slate-500 shrink-0" />
                  <span className="truncate">{hospital.address}</span>
                </div>

                {/* Bed stats */}
                <div className="space-y-1.5 mb-4">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Available Beds:</span>
                    <span className="font-bold text-white font-mono">
                      {hospital.available_beds} / {hospital.total_beds} total
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded bg-slate-800">
                    <div
                      className={`h-full rounded ${isCritical ? "bg-red-500" : "bg-emerald-500"}`}
                      style={{ width: `${Math.min(100, availPct)}%` }}
                    />
                  </div>
                </div>

                {/* Additional metrics */}
                <div className="grid grid-cols-2 gap-2 text-[11px] pt-3 border-t border-slate-900">
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <Activity size={13} className="text-red-400" />
                    <span>ICU Capacity: <strong>{hospital.icu_capacity}</strong></span>
                  </div>
                  <div className="text-right text-emerald-400 font-semibold">
                    {hospital.has_emergency_dept ? "24/7 Trauma Unit" : "Standard"}
                  </div>
                </div>
              </div>

              {/* Adjust Beds */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-900 text-xs">
                <span className="text-slate-500 flex items-center gap-1">
                  <Phone size={11} />
                  <span>{hospital.contact_phone}</span>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleUpdateBeds(hospital.id, hospital.available_beds - 2)}
                    className="rounded bg-slate-900 border border-slate-800 px-2 py-0.5 text-slate-300 hover:bg-slate-800"
                  >
                    -2
                  </button>
                  <button
                    onClick={() => handleUpdateBeds(hospital.id, hospital.available_beds + 2)}
                    className="rounded bg-slate-900 border border-slate-800 px-2 py-0.5 text-slate-300 hover:bg-slate-800"
                  >
                    +2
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

