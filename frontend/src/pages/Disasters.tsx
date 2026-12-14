import React, { useState, useEffect } from "react";
import { ShieldAlert, Search, MapPin, Users, Clock, AlertTriangle } from "lucide-react";
import { api } from "../services/api";
import { Link } from "react-router-dom";

export default function Disasters() {
  const [incidents, setIncidents] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get("/emergencies");
        if (res.data.success) {
          setIncidents(res.data.data);
        }
      } catch {
        // Fallback
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = incidents.filter((inc) => {
    const matchesSearch =
      inc.title?.toLowerCase().includes(search.toLowerCase()) ||
      inc.location_name?.toLowerCase().includes(search.toLowerCase()) ||
      inc.description?.toLowerCase().includes(search.toLowerCase());

    const matchesSev =
      severityFilter === "all" ||
      (inc.severity || "").toLowerCase() === severityFilter.toLowerCase();

    return matchesSearch && matchesSev;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-red-400">
              Disaster Registry
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-white">
            Monitored Emergencies & Flash Floods
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Comprehensive audit log of field reports, affected zones, and operational response tiers.
          </p>
        </div>

        <Link
          to="/emergency"
          className="self-start sm:self-auto rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-red-500 transition"
        >
          Submit New Incident
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search size={15} className="absolute left-3 top-3 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by area, landmark, or description keywords..."
            className="w-full rounded-lg border border-slate-800 bg-slate-900 py-2 pl-9 pr-4 text-xs text-white placeholder-slate-500 focus:border-red-500 outline-none"
          />
        </div>

        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="w-full sm:w-auto rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-300 outline-none focus:border-red-500"
        >
          <option value="all">All Severities</option>
          <option value="critical">Critical Priority</option>
          <option value="high">High Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="low">Low Priority</option>
        </select>
      </div>

      {/* Incidents Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-slate-800 bg-slate-950 p-5 shadow-lg flex flex-col justify-between space-y-4 hover:border-slate-700 transition"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="rounded-md border border-slate-800 bg-slate-900 px-2 py-0.5 text-[10px] font-mono text-slate-400 uppercase">
                  {item.disaster_type || item.type || "Flood"}
                </span>
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase ${
                    (item.severity || "").toLowerCase() === "critical"
                      ? "bg-red-500/10 text-red-400 border border-red-500/20"
                      : "bg-orange-500/10 text-orange-400 border border-orange-500/20"
                  }`}
                >
                  {item.severity}
                </span>
              </div>

              <h3 className="text-sm font-semibold text-white mb-2">{item.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-4 line-clamp-3">
                {item.description}
              </p>

              <div className="space-y-1.5 text-xs text-slate-400 border-t border-slate-900 pt-3">
                <div className="flex items-center gap-1.5 truncate">
                  <MapPin size={13} className="text-slate-500 shrink-0" />
                  <span className="truncate">{item.location_name || item.location}</span>
                </div>
                <div className="flex items-center justify-between text-slate-500 pt-1">
                  <span className="flex items-center gap-1">
                    <Users size={13} />
                    <span>{item.affected_count || item.affected || 1} people</span>
                  </span>
                  <span className="flex items-center gap-1 font-mono text-[11px]">
                    <Clock size={11} />
                    <span>{item.created_at ? new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Recent"}</span>
                  </span>
                </div>
              </div>
            </div>

            <Link
              to="/emergency"
              className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-center text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition"
            >
              Inspect in Incident Center
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

