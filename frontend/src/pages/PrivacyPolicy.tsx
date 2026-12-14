import React from "react";
import { Link } from "react-router-dom";
import { Shield, ArrowLeft } from "lucide-react";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition">
            <ArrowLeft size={16} />
            <span>Return to Command Portal</span>
          </Link>
          <div className="flex items-center gap-2">
            <Shield size={18} className="text-red-500" />
            <span className="text-sm font-semibold text-white">Data Protection Policy</span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12 flex-1">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 space-y-8 text-sm leading-relaxed text-slate-300">
          <div>
            <h1 className="text-2xl font-bold text-white mb-2">Privacy & Data Governance Policy</h1>
            <p className="text-xs text-slate-500">Effective Date: November 2026 | Disaster Management Authority Compliance</p>
          </div>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-white">1. Scope and Public Safety Mandate</h2>
            <p>
              This Privacy Policy governs the processing of personal data, emergency incident reports,
              geographic coordinates, and operational telemetry collected by the AI-Powered Disaster
              Response & Resource Allocation System. The system operates strictly within humanitarian
              and life-saving public safety frameworks.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-white">2. Collection of Emergency Incident Data</h2>
            <p>When citizens submit emergency reports, the system records:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
              <li>Precise location coordinates (latitude, longitude, landmark descriptors) for rescue routing.</li>
              <li>Emergency situation narratives, descriptions of trapped individuals, and reported injuries.</li>
              <li>Estimated casualty and affected headcount for triage prioritization.</li>
              <li>Contact telephone numbers strictly for rescue verification and field team coordination.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-white">3. Natural Language Processing & Automated Triage</h2>
            <p>
              Incident narratives are analyzed by an explainable natural language processing engine to
              suggest urgency categories and resource requirements. All automated recommendations
              require human verification by accredited disaster response commanders before dispatch.
              Personal data is never sold, leased, or utilized for commercial purposes.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-white">4. Data Access Controls and Role Isolation</h2>
            <p>
              Strict role-based access control (RBAC) ensures citizen contact numbers and precise domestic
              locations are accessible only to verified authorities and dispatched rescue teams.
              Public dashboard layers display aggregated incident indicators without disclosing personal identities.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-white">5. Security Governance & Audit Logging</h2>
            <p>
              All system access, report modifications, and dispatch operations are recorded in an immutable
              audit logging repository. Data in transit is secured using modern cryptographic transport protocols,
              and passwords are encrypted using multi-round salted hashing.
            </p>
          </section>
        </div>
      </main>

      <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-600">
        Disaster Response Command Center • Official Emergency Logistics Protocol
      </footer>
    </div>
  );
}
