import React, { useState, useEffect } from "react";
import { ShieldAlert, RefreshCw, AlertCircle } from "lucide-react";
import ReportDisaster from "../components/reports/ReportDisaster";
import EmergencyReports, { type EmergencyReport } from "../components/reports/EmergencyReports";
import IncidentDetails from "../components/reports/IncidentDetails";
import AllocationModal from "../components/allocations/AllocationModal";
import { api } from "../services/api";
import { getSocket } from "../services/socket";

function EmergencyManagement() {
  const [reports, setReports] = useState<EmergencyReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<EmergencyReport | null>(null);
  const [allocatingReportId, setAllocatingReportId] = useState<string | number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReports = async () => {
    try {
      const response = await api.get("/emergencies?limit=50");
      if (response.data.success) {
        setReports(response.data.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Error fetching live emergency reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();

    // Connect to real-time WebSockets
    const socket = getSocket();
    socket.on("emergency:new", (newReport: EmergencyReport) => {
      setReports((prev) => [newReport, ...prev]);
    });

    socket.on("emergency:updated", (payload: any) => {
      setReports((prev) =>
        prev.map((r) => (r.id === payload.report.id ? payload.report : r))
      );
      if (selectedReport && selectedReport.id === payload.report.id) {
        setSelectedReport(payload.report);
      }
    });

    return () => {
      socket.off("emergency:new");
      socket.off("emergency:updated");
    };
  }, [selectedReport]);

  function handleNewReport(newReport: EmergencyReport) {
    setReports((current) => [newReport, ...current]);
    setSelectedReport(newReport);
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            <p className="text-xs uppercase font-bold tracking-wider text-red-400">
              Emergency Operations Center
            </p>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-white">
            Incident Management & Response Triage
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Log, inspect, verify and assign tactical rescue units for reported flood emergencies.
          </p>
        </div>

        <button
          onClick={fetchReports}
          className="self-start sm:self-auto rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition flex items-center gap-2"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          <span>Sync Operations Feed</span>
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-950/40 p-4 text-xs text-red-300 flex items-center gap-2">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Report + Details */}
      <div className="grid gap-6 xl:grid-cols-2">
        <ReportDisaster onReport={handleNewReport} />

        {selectedReport ? (
          <IncidentDetails
            report={selectedReport}
            onClose={() => setSelectedReport(null)}
            onStatusUpdate={(updated) => {
              setSelectedReport(updated);
              fetchReports();
            }}
            onTriggerAllocation={(id) => setAllocatingReportId(id)}
          />
        ) : (
          <div className="flex min-h-[400px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/50 p-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 text-slate-500 mb-3">
              <ShieldAlert size={28} />
            </div>
            <h3 className="font-semibold text-white text-sm">
              No Incident Selected
            </h3>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              Select an incident from the operational queue below to review AI extraction
              factors, verify severity levels, or trigger resource allocation.
            </p>
          </div>
        )}
      </div>

      {/* Reports Queue */}
      <EmergencyReports
        reports={reports}
        onSelect={(report) => setSelectedReport(report)}
        selectedId={selectedReport?.id}
      />

      {/* Allocation Optimization Modal */}
      {allocatingReportId && (
        <AllocationModal
          reportId={allocatingReportId}
          onClose={() => setAllocatingReportId(null)}
          onApproved={() => {
            fetchReports();
          }}
        />
      )}
    </div>
  );
}

export default EmergencyManagement;