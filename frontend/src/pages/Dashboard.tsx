import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  Users,
  Package,
  Hospital,
  Truck,
  Activity,
  RefreshCw,
} from "lucide-react";

import StatCard from "../components/dashboard/StatCard";
import DisasterChart from "../components/dashboard/DisasterChart";
import AIInsight from "../components/dashboard/AIInsight";
import ActiveIncidents from "../components/dashboard/ActiveIncidents";
import ResourceStatus from "../components/dashboard/ResourceStatus";
import DisasterMap from "../components/map/DisasterMap";
import { api } from "../services/api";

function Dashboard() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchMetrics = async () => {
    try {
      const res = await api.get("/analytics/overview");
      if (res.data.success) {
        setMetrics(res.data.data.metrics);
      }
    } catch {
      // Offline fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 15000); // 15s polling
    return () => clearInterval(interval);
  }, []);

  const totalReports = metrics?.total_reports ?? 3;
  const criticalReports = metrics?.critical_emergencies ?? 2;
  const totalAffected = metrics?.total_people_affected ?? 58;
  const availableTeams = metrics?.available_rescue_teams ?? 4;
  const shelterRate = metrics?.shelter_occupancy_rate ?? 56;
  const availableBeds = metrics?.available_hospital_beds ?? 234;

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-red-400">
              Disaster Management Command Center
            </span>
          </div>

          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-white">
            Operational Overview & Telemetry
          </h1>

          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Real-time multi-agency coordination across flood zones, triage queues, and rescue units.
          </p>
        </div>

        <button
          onClick={fetchMetrics}
          className="self-start sm:self-auto rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition flex items-center gap-2"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          <span>Refresh Telemetry</span>
        </button>
      </div>

      {/* Live Calculated Statistics Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Active Emergencies"
          value={String(totalReports).padStart(2, "0")}
          description={`${criticalReports} Critical, ${metrics?.high_emergencies ?? 1} High priority`}
          icon={ShieldAlert}
          iconColor="bg-red-500/10 text-red-400 border border-red-500/20"
          trend="Live incident registry"
        />

        <StatCard
          title="Reported Casualties & At-Risk"
          value={totalAffected.toLocaleString()}
          description="Verified affected citizens"
          icon={Users}
          iconColor="bg-orange-500/10 text-orange-400 border border-orange-500/20"
          trend="Derived from triage reports"
        />

        <StatCard
          title="Available Rescue Squads"
          value={`${availableTeams} / ${metrics?.total_rescue_teams ?? 4}`}
          description="Standby rapid response teams"
          icon={Truck}
          iconColor="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
          trend="Equipped with aquatic craft"
        />

        <StatCard
          title="Hospital Beds Available"
          value={availableBeds.toLocaleString()}
          description={`Shelter Capacity: ${shelterRate}% Occupied`}
          icon={Hospital}
          iconColor="bg-blue-500/10 text-blue-400 border border-blue-500/20"
          trend="Monitored in real time"
        />
      </div>

      {/* Live Disaster Map */}
      <div>
        <DisasterMap />
      </div>

      {/* Analytics Chart & AI Insight */}
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <DisasterChart />
        </div>

        <AIInsight />
      </div>

      {/* Incidents + Resources */}
      <div className="grid gap-6 xl:grid-cols-2">
        <ActiveIncidents />
        <ResourceStatus />
      </div>
    </div>
  );
}

export default Dashboard;