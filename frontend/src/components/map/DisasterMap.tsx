import React, { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  Polyline,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { api } from "../../services/api";

function createMarkerIcon(color: string, label: string) {
  return L.divIcon({
    className: "",
    html: `
      <div style="
        width: 26px;
        height: 26px;
        background: ${color};
        border: 2px solid white;
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 11px;
        font-weight: bold;
        box-shadow: 0 0 10px ${color};
      ">
        ${label}
      </div>
    `,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });
}

function DisasterMap() {
  const [reports, setReports] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [shelters, setShelters] = useState<any[]>([]);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [filterType, setFilterType] = useState<string>("all");

  useEffect(() => {
    async function loadGISData() {
      try {
        const [repRes, teamRes, shelterRes, hospRes] = await Promise.all([
          api.get("/emergencies"),
          api.get("/teams"),
          api.get("/shelters"),
          api.get("/hospitals"),
        ]);

        if (repRes.data.success) setReports(repRes.data.data);
        if (teamRes.data.success) setTeams(teamRes.data.data);
        if (shelterRes.data.success) setShelters(shelterRes.data.data);
        if (hospRes.data.success) setHospitals(hospRes.data.data);
      } catch (err) {
        console.warn("Using GIS baseline data:", err);
      }
    }
    loadGISData();
  }, []);

  const getPriorityColor = (sev: string) => {
    switch (sev?.toLowerCase()) {
      case "critical":
        return "#ef4444";
      case "high":
        return "#f97316";
      case "medium":
        return "#eab308";
      default:
        return "#22c55e";
    }
  };

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950 shadow-2xl">
      {/* Top Filter Controls */}
      <div className="absolute top-4 right-4 z-[1000] flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/90 p-1.5 shadow-xl backdrop-blur">
        <button
          onClick={() => setFilterType("all")}
          className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
            filterType === "all" ? "bg-red-600 text-white" : "text-slate-400 hover:text-white"
          }`}
        >
          All Layers
        </button>
        <button
          onClick={() => setFilterType("incidents")}
          className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
            filterType === "incidents" ? "bg-red-600 text-white" : "text-slate-400 hover:text-white"
          }`}
        >
          Incidents ({reports.length})
        </button>
        <button
          onClick={() => setFilterType("teams")}
          className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
            filterType === "teams" ? "bg-red-600 text-white" : "text-slate-400 hover:text-white"
          }`}
        >
          Rescue Units ({teams.length})
        </button>
        <button
          onClick={() => setFilterType("facilities")}
          className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
            filterType === "facilities" ? "bg-red-600 text-white" : "text-slate-400 hover:text-white"
          }`}
        >
          Shelters & Hospitals
        </button>
      </div>

      {/* Map View */}
      <div className="h-[520px]">
        <MapContainer
          center={[12.935, 77.65]}
          zoom={12}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Emergency Incidents */}
          {(filterType === "all" || filterType === "incidents") &&
            reports.map((report) => {
              const color = getPriorityColor(report.severity);
              const lat = report.latitude || 12.935;
              const lon = report.longitude || 77.677;

              return (
                <React.Fragment key={report.id}>
                  <Marker
                    position={[lat, lon]}
                    icon={createMarkerIcon(color, "!")}
                  >
                    <Popup>
                      <div className="min-w-[200px] text-xs text-slate-900 space-y-1">
                        <h4 className="font-bold text-sm text-red-600">{report.title}</h4>
                        <p><strong>Sector:</strong> {report.display_address || report.location_name || report.location}</p>
                        <p><strong>Priority:</strong> {report.severity?.toUpperCase()}</p>
                        <p><strong>Affected:</strong> {report.affected_count || report.affected} people</p>
                        <p><strong>Status:</strong> {report.status}</p>
                        {report.classification && (
                          <div className="mt-2 pt-2 border-t border-slate-300">
                            <span className="font-semibold block text-slate-700">AI Triage Factors:</span>
                            <span className="text-[11px] text-slate-600">
                              {report.classification.category}
                            </span>
                          </div>
                        )}
                      </div>
                    </Popup>
                  </Marker>

                  <Circle
                    center={[lat, lon]}
                    radius={report.severity?.toLowerCase() === "critical" ? 1800 : 1000}
                    pathOptions={{
                      color,
                      fillColor: color,
                      fillOpacity: 0.15,
                      weight: 1,
                    }}
                  />
                </React.Fragment>
              );
            })}

          {/* Rescue Teams */}
          {(filterType === "all" || filterType === "teams") &&
            teams.map((team) => (
              <Marker
                key={team.id}
                position={[team.latitude, team.longitude]}
                icon={createMarkerIcon("#3b82f6", "R")}
              >
                <Popup>
                  <div className="min-w-[180px] text-xs text-slate-900 space-y-1">
                    <h4 className="font-bold text-sm text-blue-600">{team.name}</h4>
                    <p><strong>Station Base:</strong> {team.base_location_name}</p>
                    <p><strong>Vehicle:</strong> {team.vehicle_type?.toUpperCase()}</p>
                    <p><strong>Status:</strong> {team.availability_status?.toUpperCase()}</p>
                    <p><strong>Capabilities:</strong> {team.capabilities?.join(", ")}</p>
                  </div>
                </Popup>
              </Marker>
            ))}

          {/* Shelters */}
          {(filterType === "all" || filterType === "facilities") &&
            shelters.map((shelter) => (
              <Marker
                key={shelter.id}
                position={[shelter.latitude, shelter.longitude]}
                icon={createMarkerIcon("#10b981", "S")}
              >
                <Popup>
                  <div className="min-w-[180px] text-xs text-slate-900 space-y-1">
                    <h4 className="font-bold text-sm text-emerald-600">{shelter.name}</h4>
                    <p><strong>Address:</strong> {shelter.address}</p>
                    <p>
                      <strong>Occupancy:</strong> {shelter.current_occupancy} / {shelter.total_capacity}
                    </p>
                    <p>
                      <strong>Medical Unit:</strong> {shelter.has_medical_facility ? "Yes" : "No"}
                    </p>
                  </div>
                </Popup>
              </Marker>
            ))}

          {/* Hospitals */}
          {(filterType === "all" || filterType === "facilities") &&
            hospitals.map((hospital) => (
              <Marker
                key={hospital.id}
                position={[hospital.latitude, hospital.longitude]}
                icon={createMarkerIcon("#8b5cf6", "H")}
              >
                <Popup>
                  <div className="min-w-[180px] text-xs text-slate-900 space-y-1">
                    <h4 className="font-bold text-sm text-indigo-600">{hospital.name}</h4>
                    <p><strong>Address:</strong> {hospital.address}</p>
                    <p>
                      <strong>Beds:</strong> {hospital.available_beds} available / {hospital.total_beds} total
                    </p>
                    <p><strong>ICU Capacity:</strong> {hospital.icu_capacity} beds</p>
                  </div>
                </Popup>
              </Marker>
            ))}

          {/* Tactical Route Demonstration Between Team Alpha and Bellandur Incident */}
          <Polyline
            positions={[
              [12.9818, 77.6186], // Ulsoor Lake Station
              [12.955, 77.645],
              [12.9352, 77.6772], // Bellandur Lake Incident
            ]}
            pathOptions={{ color: "#ef4444", weight: 3, dashArray: "5, 10" }}
          />
        </MapContainer>
      </div>

      {/* Route Disclaimer Banner */}
      <div className="border-t border-slate-800 bg-slate-900/90 px-4 py-2 text-[11px] text-slate-400 flex items-center justify-between">
        <span>Route overlays are algorithmic estimates based on road network accessibility. Always verify bridge clearances during flash floods.</span>
        <span className="font-mono text-slate-500">GIS Engine: OpenStreetMap & PostGIS</span>
      </div>
    </div>
  );
}

export default DisasterMap;