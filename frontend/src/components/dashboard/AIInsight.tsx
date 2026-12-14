import React, { useState, useEffect } from "react";
import {
  Cpu,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";

function AIInsight() {
  const [metrics, setMetrics] = useState<any>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await api.get("/analytics/overview");
        if (res.data.success) {
          setMetrics(res.data.data.metrics);
        }
      } catch {
        // Fallback default
      }
    }
    loadData();
  }, []);

  const criticalCount = metrics?.critical_emergencies ?? 2;
  const highCount = metrics?.high_emergencies ?? 1;

  return (
    <div className="rounded-xl border border-red-900/40 bg-slate-950 p-6 shadow-xl flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-500/10 p-3 text-red-400 border border-red-500/20">
              <Cpu size={22} />
            </div>

            <div>
              <h2 className="font-semibold text-white text-base">
                AI Triage Intelligence
              </h2>
              <p className="text-xs text-slate-500 font-mono">
                Model: NLP-Rules-v2.1 • Decision Support
              </p>
            </div>
          </div>

          <span className="rounded-md border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-400">
            ACTIVE SECTOR
          </span>
        </div>

        <div className="mt-6 rounded-lg border border-red-900/30 bg-red-950/20 p-4">
          <div className="flex gap-3">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-red-400" />
            <div>
              <h3 className="text-sm font-semibold text-red-300">
                Flood Risk & Inundation Triage Active
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Extracting emergency indicators from field narratives. Prioritizes life threats,
                motorized boat needs in deep water, and trapped residents across monitored basins.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-lg border border-slate-800 bg-slate-900 p-3">
            <span className="text-slate-500 block">Critical Triage Cases</span>
            <span className="text-lg font-bold text-red-400 mt-1 block">
              {criticalCount} Incidents
            </span>
            <span className="text-[10px] text-slate-500">Requires aquatic/medical unit</span>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-900 p-3">
            <span className="text-slate-500 block">High Priority Cases</span>
            <span className="text-lg font-bold text-orange-400 mt-1 block">
              {highCount} Incidents
            </span>
            <span className="text-[10px] text-slate-500">Subsistence/Evac queue</span>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-emerald-400">
          <ShieldCheck size={14} />
          <span>Human Verification Required</span>
        </div>

        <Link
          to="/emergency"
          className="flex items-center gap-1.5 text-xs font-semibold text-red-400 hover:text-red-300 transition"
        >
          <span>Review AI Classifications</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}

export default AIInsight;