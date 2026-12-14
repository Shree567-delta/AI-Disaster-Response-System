import React, { useState, useEffect } from "react";
import { ShieldAlert, AlertTriangle, ArrowRight, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";

function ActiveIncidents() {
  const [incidents, setIncidents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get("/emergencies?limit=4");
        if (res.data.success) {
          setIncidents(res.data.data);
        }
      } catch {
        // Fallback handled
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-6 shadow-xl flex flex-col justify-between">
      <div>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-white">
              Critical Field Incidents
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Active disaster situations under operational response
            </p>
          </div>

          <span className="rounded-md border border-red-500/20 bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-400">
            {incidents.length} Active
          </span>
        </div>

        <div className="space-y-3">
          {loading ? (
            <div className="py-8 text-center text-xs text-slate-500">
              Loading field incident telemetry...
            </div>
          ) : incidents.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              Zero active emergencies reported.
            </div>
          ) : (
            incidents.map((incident) => {
              const sev = (incident.severity || "medium").toLowerCase();
              const badgeStyle =
                sev === "critical"
                  ? "bg-red-500/10 text-red-400 border border-red-500/20"
                  : sev === "high"
                  ? "bg-orange-500/10 text-orange-400 border border-orange-500/20"
                  : "bg-amber-500/10 text-amber-400 border border-amber-500/20";

              return (
                <div
                  key={incident.id}
                  className="flex items-center gap-3.5 rounded-lg border border-slate-800 bg-slate-900/60 p-3.5 transition hover:bg-slate-900"
                >
                  <div className="rounded-lg bg-slate-800 p-2 text-slate-300 shrink-0">
                    <ShieldAlert size={18} className="text-red-400" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="text-xs font-semibold text-white truncate">
                        {incident.title}
                      </h3>
                      <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold capitalize ${badgeStyle}`}>
                        {incident.severity}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 truncate flex items-center gap-1">
                      <MapPin size={11} className="text-slate-500" />
                      <span>{incident.location_name || incident.location}</span>
                    </p>
                  </div>

                  <div className="text-right text-[11px] text-slate-500 shrink-0 font-mono">
                    {incident.affected_count ? `${incident.affected_count} affected` : "Reported"}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-800 flex justify-end">
        <Link
          to="/emergency"
          className="flex items-center gap-1.5 text-xs font-semibold text-red-400 hover:text-red-300 transition"
        >
          <span>View All Emergency Reports</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}

export default ActiveIncidents;