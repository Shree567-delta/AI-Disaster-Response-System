import React from "react";
import { Link } from "react-router-dom";
import {
  Shield,
  Radio,
  MapPin,
  Cpu,
  Truck,
  Activity,
  ArrowRight,
  CheckCircle,
  FileText,
  AlertTriangle,
} from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Navigation */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white shadow-md">
              <Shield size={22} />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-white block">
                NATIONAL DISASTER RESPONSE SYSTEM
              </span>
              <span className="text-xs text-slate-400 block">
                Emergency Decision-Support & Resource Allocation Infrastructure
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-emerald-500/30 bg-emerald-950/20 text-emerald-400 text-xs font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Network Operational: Bengaluru Sector Active</span>
            </div>
            <Link
              to="/emergency"
              className="rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-2 text-xs font-semibold text-red-300 hover:bg-red-900/50 transition"
            >
              Report Emergency
            </Link>
            <Link
              to="/login"
              className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-red-500 transition"
            >
              Command Sign In
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="border-b border-slate-800 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 py-20 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-slate-300 mb-6">
            <Radio size={14} className="text-red-500 animate-radar" />
            <span>Decision-Support Architecture for Disaster Response Authorities</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Coordinating Life-Critical Rescue and Flood Logistics in Real Time
          </h1>

          <p className="mt-6 text-lg text-slate-400 max-w-3xl mx-auto leading-relaxed">
            A centralized decision-support platform connecting citizen incident reports,
            automated natural language triage, geospatial proximity calculations, and
            constraint-based resource allocation for emergency management authorities.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              to="/emergency"
              className="rounded-lg bg-red-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-red-950/50 hover:bg-red-500 transition flex items-center gap-2"
            >
              <AlertTriangle size={18} />
              <span>Submit Urgent Incident Report</span>
            </Link>
            <Link
              to="/dashboard"
              className="rounded-lg border border-slate-700 bg-slate-900 px-6 py-3.5 text-sm font-semibold text-slate-200 hover:bg-slate-800 hover:text-white transition flex items-center gap-2"
            >
              <span>Access Command Dashboard</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          {/* Operational Advisory Warning */}
          <div className="mt-12 rounded-xl border border-amber-500/20 bg-amber-950/20 p-4 text-xs text-amber-300/90 max-w-2xl mx-auto text-left flex items-start gap-3">
            <AlertTriangle size={18} className="shrink-0 mt-0.5 text-amber-400" />
            <div>
              <span className="font-semibold block text-amber-300">
                Official Decision-Support Notice
              </span>
              <span>
                This system operates as decision support for accredited disaster management
                commanders. Algorithmic recommendations require authorized human approval
                prior to field team dispatch and resource release.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Core Operational Workflow */}
      <section className="py-20 px-6 border-b border-slate-800 bg-slate-950">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-red-500 mb-2">
              End-to-End Coordination
            </h2>
            <h3 className="text-3xl font-bold text-white">
              The Emergency Response Workflow
            </h3>
            <p className="mt-3 text-sm text-slate-400">
              Structured workflow from initial field notice through triage, routing, and resolution.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 flex flex-col justify-between">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-600/10 text-red-400 mb-4 border border-red-500/20">
                  <FileText size={22} />
                </div>
                <h4 className="text-base font-semibold text-white mb-2">
                  1. Incident Ingestion
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Citizens submit structured reports detailing water levels, trapped individuals,
                  injuries, and landmark coordinates.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-500">
                Validation & GPS capture
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 flex flex-col justify-between">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-orange-600/10 text-orange-400 mb-4 border border-orange-500/20">
                  <Cpu size={22} />
                </div>
                <h4 className="text-base font-semibold text-white mb-2">
                  2. AI Triage & Extraction
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Natural language processing identifies life threats, medical emergencies,
                  boat requirements, and suggests priority levels with explainable factors.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-500">
                FastAPI NLP microservice
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 flex flex-col justify-between">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-600/10 text-blue-400 mb-4 border border-blue-500/20">
                  <Truck size={22} />
                </div>
                <h4 className="text-base font-semibold text-white mb-2">
                  3. Resource Optimization
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Multi-criteria engine evaluates available rescue teams, spatial Haversine distance,
                  capacity limits, and inventory deficits.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-500">
                Constraint-based matching
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 flex flex-col justify-between">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-600/10 text-emerald-400 mb-4 border border-emerald-500/20">
                  <CheckCircle size={22} />
                </div>
                <h4 className="text-base font-semibold text-white mb-2">
                  4. Authority Dispatch
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Commanders review recommendations, approve field deployment, deduct warehouse supplies,
                  and broadcast live WebSocket updates to rescue units.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-500">
                Human-in-the-loop signoff
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Operational Features */}
      <section className="py-20 px-6 bg-slate-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-red-500 mb-2">
              System Capabilities
            </h2>
            <h3 className="text-3xl font-bold text-white">
              Built for High-Stakes Emergency Operations
            </h3>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-6">
              <MapPin size={24} className="text-red-400 mb-4" />
              <h4 className="text-lg font-semibold text-white mb-2">
                Geographic Information System
              </h4>
              <p className="text-sm text-slate-400 leading-relaxed">
                Interactive Leaflet maps displaying real-time incident pins color-coded by priority,
                rescue squad locations, shelter occupancy ratios, and hospital bed availability.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-6">
              <Activity size={24} className="text-orange-400 mb-4" />
              <h4 className="text-lg font-semibold text-white mb-2">
                Warehouse Inventory Governance
              </h4>
              <p className="text-sm text-slate-400 leading-relaxed">
                Tracks inflatable motorized boats, packaged potable water, emergency rations, and trauma kits.
                Transactional deductions prevent dangerous double allocation during crises.
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-6">
              <Radio size={24} className="text-emerald-400 mb-4" />
              <h4 className="text-lg font-semibold text-white mb-2">
                Live Field Telemetry
              </h4>
              <p className="text-sm text-slate-400 leading-relaxed">
                Socket.IO event bus coordinates instant notifications when new emergencies arrive,
                assignments are ratified, or shelter occupancy thresholds are reached.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 py-12 px-6 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 text-white">
              <Shield size={18} />
            </div>
            <span className="text-sm font-semibold text-white">
              AI Disaster Response Command Center
            </span>
          </div>

          <div className="flex items-center gap-6 text-xs text-slate-400">
            <Link to="/privacy-policy" className="hover:text-white transition">
              Privacy Policy
            </Link>
            <Link to="/terms-and-conditions" className="hover:text-white transition">
              Terms & Conditions
            </Link>
            <Link to="/login" className="hover:text-white transition">
              Authorized Personnel Portal
            </Link>
          </div>

          <p className="text-xs text-slate-600">
            Disaster Management Authority Decision-Support Prototype. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
