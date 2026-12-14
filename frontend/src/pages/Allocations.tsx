import React, { useState, useEffect } from "react";
import {
  Truck,
  ShieldAlert,
  Clock,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Package,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { api } from "../services/api";
import AllocationModal from "../components/allocations/AllocationModal";

export default function Allocations() {
  const [reports, setReports] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [selectedReportId, setSelectedReportId] = useState<string | number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [repRes, assignRes] = await Promise.all([
        api.get("/emergencies"),
        api.get("/assignments"),
      ]);
      if (repRes.data.success) setReports(repRes.data.data);
      if (assignRes.data.success) setAssignments(assignRes.data.data);
    } catch {
      // Offline fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-red-400">
              Tactical Logistics
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-white">
            Resource Allocation & Optimization Center
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Automated constraint-based team matching and warehouse supply provisioning for incident triage.
          </p>
        </div>

        <button
          onClick={loadData}
          className="self-start sm:self-auto rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition flex items-center gap-2"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Dispatched / Approved Missions Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-950 p-6 shadow-xl">
        <h2 className="text-base font-semibold text-white mb-1 flex items-center gap-2">
          <Truck size={18} className="text-blue-500" />
          <span>Active Mission Dispatches</span>
        </h2>
        <p className="text-xs text-slate-500 mb-5">
          Rescue squads actively en-route or deployed to verified flood sectors
        </p>

        {assignments.length === 0 ? (
          <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-8 text-center text-xs text-slate-500">
            No active field dispatches recorded yet. Use the triage queue below to compute and ratify assignments.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="pb-3 font-semibold">Incident</th>
                  <th className="pb-3 font-semibold">Assigned Unit</th>
                  <th className="pb-3 font-semibold">Transit Distance</th>
                  <th className="pb-3 font-semibold">Est. Arrival</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Gear Provisioned</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {assignments.map((asgn) => (
                  <tr key={asgn.id} className="hover:bg-slate-900/40">
                    <td className="py-3.5 pr-4 font-medium text-white">{asgn.report_id.slice(0, 8)}...</td>
                    <td className="py-3.5 pr-4 text-slate-200">{asgn.team?.name || "NDRF Unit Alpha"}</td>
                    <td className="py-3.5 pr-4">{asgn.estimated_distance_km} km</td>
                    <td className="py-3.5 pr-4 flex items-center gap-1 text-slate-400">
                      <Clock size={12} />
                      <span>{asgn.estimated_travel_minutes} mins</span>
                    </td>
                    <td className="py-3.5 pr-4">
                      <span className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 uppercase">
                        {asgn.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-slate-400">
                      {asgn.resources_allocated?.length || 0} items assigned
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Incident Triage Queue Ready for Optimization */}
      <div className="rounded-xl border border-slate-800 bg-slate-950 p-6 shadow-xl">
        <h2 className="text-base font-semibold text-white mb-1 flex items-center gap-2">
          <ShieldAlert size={18} className="text-red-500" />
          <span>Pending Incidents Awaiting Resource Assignment</span>
        </h2>
        <p className="text-xs text-slate-500 mb-5">
          Select any emergency to run multi-criteria optimization, review capability matching, and approve dispatch.
        </p>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reports.map((report) => {
            const isCritical = (report.severity || "").toLowerCase() === "critical";

            return (
              <div
                key={report.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-5 hover:border-slate-700 transition"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        isCritical
                          ? "bg-red-500/10 text-red-400 border border-red-500/20"
                          : "bg-orange-500/10 text-orange-400 border border-orange-500/20"
                      }`}
                    >
                      {report.severity}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {report.affected_count || report.affected || 1} people
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-white mb-1 line-clamp-2">
                    {report.title}
                  </h3>

                  <p className="text-xs text-slate-400 line-clamp-2 mb-3">
                    {report.description}
                  </p>

                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-4">
                    <MapPin size={12} className="shrink-0" />
                    <span className="truncate">{report.location_name || report.location}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedReportId(report.id)}
                  className="w-full rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white shadow hover:bg-red-500 transition flex items-center justify-center gap-1.5"
                >
                  <Truck size={14} />
                  <span>Optimize & Dispatch Squad</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Allocation Optimization Modal */}
      {selectedReportId && (
        <AllocationModal
          reportId={selectedReportId}
          onClose={() => setSelectedReportId(null)}
          onApproved={() => {
            loadData();
          }}
        />
      )}
    </div>
  );
}

