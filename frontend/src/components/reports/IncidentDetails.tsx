import React, { useState } from "react";
import {
  MapPin,
  Users,
  Clock,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  Truck,
  X,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import type { EmergencyReport } from "./EmergencyReports";
import { api } from "../../services/api";

interface IncidentDetailsProps {
  report: EmergencyReport | null;
  onClose: () => void;
  onStatusUpdate?: (updatedReport: EmergencyReport) => void;
  onTriggerAllocation?: (reportId: string | number) => void;
}

function IncidentDetails({
  report,
  onClose,
  onStatusUpdate,
  onTriggerAllocation,
}: IncidentDetailsProps) {
  const [updating, setUpdating] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  if (!report) {
    return null;
  }

  const loc = report.location_name || report.location || "Location not specified";
  const people = report.affected_count ?? report.affected ?? 0;
  const classification = report.classification;

  const handleUpdateStatus = async (newStatus: string) => {
    setUpdating(true);
    setActionMessage(null);
    try {
      const response = await api.patch(`/emergencies/${report.id}/status`, {
        status: newStatus,
        note: `Status updated to ${newStatus} by commander.`,
      });
      if (response.data.success) {
        setActionMessage(`Status updated to ${newStatus.toUpperCase()}`);
        onStatusUpdate?.(response.data.data);
      }
    } catch (err: any) {
      setActionMessage(err.response?.data?.error || "Status update failed");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-6 shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between border-b border-slate-800 pb-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-red-400 block">
            Emergency Incident Dossier
          </span>
          <h2 className="mt-1 text-xl font-bold text-white">
            {report.title || `${report.disaster_type || report.type || "Flood"} Incident`}
          </h2>
        </div>

        <button
          onClick={onClose}
          className="rounded-lg border border-slate-800 p-2 text-slate-400 hover:bg-slate-900 hover:text-white transition"
        >
          <X size={16} />
        </button>
      </div>

      {actionMessage && (
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-3 text-xs text-slate-300 flex items-center gap-2">
          <CheckCircle2 size={14} className="text-emerald-400" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* Grid of Core Incident Attributes */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-3">
          <span className="text-slate-500 block mb-1">Incident Priority</span>
          <span className="font-semibold text-white capitalize">{report.severity}</span>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900 p-3">
          <span className="text-slate-500 block mb-1">Affected Headcount</span>
          <span className="font-semibold text-white">{people.toLocaleString()} persons</span>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900 p-3">
          <span className="text-slate-500 block mb-1">Operational Status</span>
          <span className="font-semibold text-white uppercase text-[11px]">{report.status}</span>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900 p-3">
          <span className="text-slate-500 block mb-1">Disaster Sector</span>
          <span className="font-semibold text-white capitalize">{report.disaster_type || report.type || "Flood"}</span>
        </div>
      </div>

      {/* Location */}
      <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
        <MapPin size={15} className="text-red-500 shrink-0" />
        <span className="font-medium text-white">Location Landmark:</span>
        <span className="text-slate-400 truncate">{loc}</span>
      </div>

      {/* Narrative */}
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-2">
          Citizen Field Narrative
        </span>
        <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-4 text-xs leading-relaxed text-slate-300">
          {report.description}
        </div>
      </div>

      {/* AI Triage & Explainability Factors Card */}
      {classification && (
        <div className="rounded-xl border border-red-900/40 bg-red-950/10 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-red-400">
              <Cpu size={16} />
              <span className="text-xs font-bold uppercase tracking-wider">
                AI NLP Triage & Feature Analysis
              </span>
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              Model: {classification.model_version || "v2.1"} • Conf: {Math.round((classification.confidence_score || 0.88) * 100)}%
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
            <div className="rounded border border-slate-800 bg-slate-900 p-2">
              <span className="text-slate-500 block">Category:</span>
              <span className="font-semibold text-slate-200">{classification.category}</span>
            </div>
            <div className="rounded border border-slate-800 bg-slate-900 p-2">
              <span className="text-slate-500 block">Aquatic Boat Needed:</span>
              <span className={classification.requires_boat ? "text-red-400 font-semibold" : "text-slate-400"}>
                {classification.requires_boat ? "Yes (Motorized Craft)" : "Standard Transit"}
              </span>
            </div>
            <div className="rounded border border-slate-800 bg-slate-900 p-2">
              <span className="text-slate-500 block">Medical Attention:</span>
              <span className={classification.has_injuries ? "text-orange-400 font-semibold" : "text-slate-400"}>
                {classification.has_injuries ? "Acute Trauma Reported" : "None Reported"}
              </span>
            </div>
          </div>

          {/* Explainable Factors List */}
          {classification.explanation_factors && classification.explanation_factors.length > 0 && (
            <div className="mt-2">
              <span className="text-[11px] font-semibold text-slate-400 block mb-1.5">
                Explainable Decision Drivers:
              </span>
              <ul className="space-y-1 text-[11px] text-slate-300">
                {classification.explanation_factors.map((factor: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-red-500 font-bold">•</span>
                    <span>{factor}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Commander Action Bar */}
      <div className="pt-2 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          disabled={updating}
          onClick={() => handleUpdateStatus("verified")}
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition flex items-center justify-center gap-2"
        >
          <CheckCircle2 size={14} className="text-amber-400" />
          <span>Verify Triage</span>
        </button>

        <button
          type="button"
          onClick={() => onTriggerAllocation?.(report.id)}
          className="rounded-lg bg-red-600 px-3 py-2.5 text-xs font-semibold text-white shadow hover:bg-red-500 transition flex items-center justify-center gap-2"
        >
          <Truck size={14} />
          <span>Optimize Allocation</span>
        </button>

        <button
          type="button"
          disabled={updating}
          onClick={() => handleUpdateStatus("resolved")}
          className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 px-3 py-2.5 text-xs font-semibold text-emerald-400 hover:bg-emerald-900/30 transition flex items-center justify-center gap-2"
        >
          <CheckCircle2 size={14} />
          <span>Mark Resolved</span>
        </button>
      </div>
    </div>
  );
}

export default IncidentDetails;
