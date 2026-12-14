import React, { useState, useEffect } from "react";
import {
  Truck,
  MapPin,
  Clock,
  ShieldCheck,
  AlertTriangle,
  X,
  Loader2,
  CheckCircle2,
  Package,
} from "lucide-react";
import { api } from "../../services/api";

interface AllocationModalProps {
  reportId: string | number | null;
  onClose: () => void;
  onApproved?: () => void;
}

export default function AllocationModal({ reportId, onClose, onApproved }: AllocationModalProps) {
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState(false);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!reportId) return;

    async function fetchRecommendation() {
      setLoading(true);
      setError(null);
      try {
        const response = await api.post("/assignments/recommend", { report_id: reportId });
        if (response.data.success) {
          setData(response.data.data);
        } else {
          setError(response.data.error || "Unable to compute resource allocation.");
        }
      } catch (err: any) {
        setError(err.response?.data?.error || "Resource allocation engine computation failed.");
      } finally {
        setLoading(false);
      }
    }

    fetchRecommendation();
  }, [reportId]);

  const handleApprove = async () => {
    if (!data?.assignment?.id) return;
    setApproving(true);
    setError(null);

    try {
      const response = await api.post("/assignments/approve", {
        assignment_id: data.assignment.id,
        notes: notes.trim() || "Operational dispatch approved by commander.",
      });

      if (response.data.success) {
        setSuccess(true);
        setTimeout(() => {
          onApproved?.();
          onClose();
        }, 1500);
      } else {
        setError(response.data.error || "Assignment approval failed.");
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Error approving emergency dispatch.");
    } finally {
      setApproving(false);
    }
  };

  if (!reportId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl rounded-xl border border-slate-800 bg-slate-950 p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-600/10 text-red-500 border border-red-500/20">
              <Truck size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Resource Allocation & Dispatch Optimizer
              </h3>
              <p className="text-xs text-slate-400">
                Constraint-based multi-criteria rescue team and inventory assignment
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-900 hover:text-white transition"
          >
            <X size={18} />
          </button>
        </div>

        {loading ? (
          <div className="py-16 text-center space-y-3">
            <Loader2 size={32} className="animate-spin mx-auto text-red-500" />
            <p className="text-xs text-slate-400">
              Computing optimal team proximity, capabilities, and inventory availability...
            </p>
          </div>
        ) : error ? (
          <div className="py-8 space-y-4">
            <div className="rounded-lg border border-red-500/30 bg-red-950/40 p-4 text-xs text-red-300 flex items-start gap-2.5">
              <AlertTriangle size={18} className="shrink-0 text-red-400 mt-0.5" />
              <div>
                <span className="font-semibold block">Optimization Alert</span>
                <span>{error}</span>
              </div>
            </div>
            <div className="text-right">
              <button
                onClick={onClose}
                className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2 text-xs text-slate-300 hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        ) : success ? (
          <div className="py-12 text-center space-y-3">
            <CheckCircle2 size={40} className="mx-auto text-emerald-400" />
            <h4 className="text-base font-bold text-white">Emergency Dispatch Ratified</h4>
            <p className="text-xs text-slate-400">
              Team status updated to ASSIGNED and warehouse inventory deducted successfully.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Selected Team Card */}
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Recommended Response Squad
                </span>
                <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-400 border border-emerald-500/20">
                  Feasibility Match: {data.feasibility_score}%
                </span>
              </div>

              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-base font-bold text-white">{data.selected_team.name}</h4>
                  <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                    <span className="flex items-center gap-1">
                      <MapPin size={12} className="text-slate-500" />
                      <span>{data.selected_team.base_location_name}</span>
                    </span>
                  </div>
                </div>

                <div className="text-right text-xs">
                  <div className="text-slate-200 font-semibold">{data.assignment.estimated_distance_km} km away</div>
                  <div className="text-slate-500 flex items-center justify-end gap-1 mt-0.5">
                    <Clock size={11} />
                    <span>Est. {data.assignment.estimated_travel_minutes} mins travel</span>
                  </div>
                </div>
              </div>

              {/* Capabilities */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {data.selected_team.capabilities.map((cap: string) => (
                  <span
                    key={cap}
                    className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300 font-mono"
                  >
                    {cap}
                  </span>
                ))}
              </div>
            </div>

            {/* Allocated Resources */}
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-2">
                Operational Gear & Supplies Provisioned
              </span>
              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 space-y-2">
                {data.allocated_resources.length === 0 ? (
                  <span className="text-xs text-slate-500">Standard field gear assigned.</span>
                ) : (
                  data.allocated_resources.map((item: any) => (
                    <div
                      key={item.resource_id}
                      className="flex items-center justify-between text-xs text-slate-300 py-1 border-b border-slate-800/60 last:border-0"
                    >
                      <span className="flex items-center gap-2">
                        <Package size={13} className="text-red-400" />
                        <span>{item.resource_name}</span>
                      </span>
                      <span className="font-semibold text-white">{item.quantity} units</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Shortages Alert if any */}
            {data.shortages && data.shortages.length > 0 && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-950/30 p-3 text-xs text-amber-300 space-y-1">
                <span className="font-semibold block flex items-center gap-1.5">
                  <AlertTriangle size={14} className="text-amber-400" />
                  <span>Inventory Shortage Warning</span>
                </span>
                {data.shortages.map((s: any) => (
                  <p key={s.category} className="text-[11px] text-amber-400/90 pl-5">
                    • Deficit of {s.deficit} in category '{s.category}' (Required: {s.required}, Available: {s.available}).
                  </p>
                ))}
              </div>
            )}

            {/* AI Reasoning Text */}
            <div className="text-xs text-slate-400 bg-slate-900/40 p-3 rounded-lg border border-slate-800">
              <span className="text-slate-300 font-semibold block mb-1">Recommendation Rationalization:</span>
              <p className="leading-relaxed text-[11px]">{data.reasoning}</p>
            </div>

            {/* Mission Notes */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">
                Commander Field Instructions (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Approach via Ring Road flyover to avoid 80ft road bottleneck"
                className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-red-500 outline-none"
              />
            </div>

            {/* Action Bar */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={approving}
                onClick={handleApprove}
                className="rounded-lg bg-red-600 px-5 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-red-500 disabled:opacity-50 transition flex items-center gap-2"
              >
                {approving ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Transmitting Dispatch Authorization...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={15} />
                    <span>Approve & Dispatch Rescue Squad</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
