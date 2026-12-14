import React, { useMemo, useState } from "react";
import { MapPin, Users, Clock, AlertTriangle, ShieldAlert } from "lucide-react";

export interface EmergencyReport {
  id: string | number;
  title?: string;
  type?: string;
  disaster_type?: string;
  location?: string;
  location_name?: string;
  severity: "critical" | "high" | "medium" | "low" | "Critical" | "High" | "Medium" | "Low";
  affected?: number;
  affected_count?: number;
  status: "pending" | "ai_analyzed" | "verified" | "assigned" | "responding" | "resolved" | "Active" | "Responding" | "Resolved";
  description: string;
  time?: string;
  created_at?: string;
  classification?: any;
}

interface EmergencyReportsProps {
  reports: EmergencyReport[];
  onSelect: (report: EmergencyReport) => void;
  selectedId?: string | number;
}

function EmergencyReports({ reports, onSelect, selectedId }: EmergencyReportsProps) {
  const [severityFilter, setSeverityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const sev = (report.severity || "").toLowerCase();
      const st = (report.status || "").toLowerCase();

      const severityMatch =
        severityFilter === "All" || sev === severityFilter.toLowerCase();

      const statusMatch =
        statusFilter === "All" || st === statusFilter.toLowerCase();

      return severityMatch && statusMatch;
    });
  }, [reports, severityFilter, statusFilter]);

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 shadow-xl overflow-hidden">
      {/* Header */}
      <div className="border-b border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <ShieldAlert size={18} className="text-red-500" />
            <span>Active Emergency Incident Queue</span>
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Real-time feed of citizen reports, AI triage analysis, and assignment statuses.
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-red-500"
          >
            <option value="All">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-red-500"
          >
            <option value="All">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="ai_analyzed">AI Analyzed</option>
            <option value="verified">Verified</option>
            <option value="assigned">Assigned</option>
            <option value="responding">Responding</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>

      {/* Reports List */}
      <div className="divide-y divide-slate-800/80 max-h-[500px] overflow-y-auto custom-scrollbar">
        {filteredReports.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">
            No emergency reports match the selected filters.
          </div>
        ) : (
          filteredReports.map((report) => {
            const isSelected = selectedId === report.id;
            const locName = report.display_address || report.location_name || report.location || "Unknown Location";
            const affectedTotal = report.affected_count ?? report.affected ?? 0;
            const timeStr = report.created_at
              ? new Date(report.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
              : report.time || "Recent";

            return (
              <button
                key={report.id}
                type="button"
                onClick={() => onSelect(report)}
                className={`w-full p-4 text-left transition ${
                  isSelected
                    ? "bg-slate-900/90 border-l-4 border-l-red-500"
                    : "hover:bg-slate-900/50"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-sm text-white truncate">
                        {report.title || `${(report.disaster_type || report.type || "Flood").toUpperCase()} Alert`}
                      </span>
                      <SeverityBadge severity={report.severity} />
                      <StatusBadge status={report.status} />
                    </div>

                    <div className="flex items-center gap-4 text-xs text-slate-400">
                      <span className="flex items-center gap-1 truncate">
                        <MapPin size={13} className="text-slate-500 shrink-0" />
                        <span>{locName}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs shrink-0 text-slate-400">
                    <span className="flex items-center gap-1">
                      <Users size={13} className="text-slate-500" />
                      <span>{affectedTotal.toLocaleString()} affected</span>
                    </span>

                    <span className="flex items-center gap-1 text-[11px] text-slate-500">
                      <Clock size={12} />
                      <span>{timeStr}</span>
                    </span>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

function SeverityBadge({ severity }: { severity: string }) {
  const s = severity.toLowerCase();
  const styles: Record<string, string> = {
    critical: "bg-red-500/10 text-red-400 border-red-500/30",
    high: "bg-orange-500/10 text-orange-400 border-orange-500/30",
    medium: "bg-amber-500/10 text-amber-400 border-amber-500/30",
    low: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  };

  const style = styles[s] || styles.medium;
  const label = s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold tracking-wide ${style}`}>
      {label}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  const styles: Record<string, string> = {
    pending: "bg-slate-800 text-slate-400",
    ai_analyzed: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
    verified: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
    assigned: "bg-purple-900/40 text-purple-300 border border-purple-500/20", // muted slate-purple
    responding: "bg-orange-500/10 text-orange-400 border border-orange-500/20",
    resolved: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    active: "bg-red-500/10 text-red-400 border border-red-500/20",
  };

  const style = styles[s] || "bg-slate-800 text-slate-400";
  const label = s.replace("_", " ").toUpperCase();

  return (
    <span className={`rounded-md px-2 py-0.5 text-[10px] font-medium tracking-wider ${style}`}>
      {label}
    </span>
  );
}

export default EmergencyReports;