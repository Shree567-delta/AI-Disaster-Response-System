import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Send, MapPin, Loader2 } from "lucide-react";
import { api } from "../../services/api";

interface DisasterReport {
  title?: string;
  type: string;
  location: string;
  severity: "Critical" | "High" | "Medium" | "Low";
  affected: number;
  description: string;
}

interface ReportDisasterProps {
  onReport?: (report: any) => void;
}

function ReportDisaster({ onReport }: ReportDisasterProps) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState("flood");
  const [location, setLocation] = useState("");
  const [latitude, setLatitude] = useState<number>(12.9352);
  const [longitude, setLongitude] = useState<number>(77.6772);
  const [affected, setAffected] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Capture GPS coordinates from browser
  const handleDetectGPS = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLatitude(parseFloat(pos.coords.latitude.toFixed(6)));
          setLongitude(parseFloat(pos.coords.longitude.toFixed(6)));
          if (!location) {
            setLocation(`GPS: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
          }
        },
        () => {
          // Default coordinate maintained
        }
      );
    }
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(false);

    if (!location.trim() || !description.trim()) {
      setError("Please provide both an incident location and description.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        title: title.trim() || `${type.toUpperCase()} Report at ${location}`,
        description: description.trim(),
        disaster_type: type.toLowerCase(),
        location_name: location.trim(),
        latitude,
        longitude,
        affected_count: parseInt(affected || "1", 10),
      };

      const response = await api.post("/emergencies", payload);

      if (response.data.success) {
        setSuccess(true);
        onReport?.(response.data.data);
        setTitle("");
        setLocation("");
        setAffected("");
        setDescription("");
      } else {
        setError(response.data.error || "Submission failed.");
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Unable to submit emergency report to command center.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-6 shadow-xl">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-white">
          Submit Emergency Report
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Official incident logging for immediate triage and rescue resource assignment.
        </p>
      </div>

      {success && (
        <div className="mb-5 flex items-start gap-3 rounded-lg border border-emerald-500/30 bg-emerald-950/40 p-4 text-xs text-emerald-300">
          <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-400" />
          <div>
            <span className="font-semibold block">Incident Dispatched to Triage Queue</span>
            <span>AI triage classification has analyzed the report and alerted sector response teams.</span>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-5 flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-950/40 p-4 text-xs text-red-300">
          <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Incident Headline
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Ground floor inundated with 5 trapped residents"
            className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-red-500 placeholder:text-slate-600"
          />
        </div>

        {/* Disaster Type & Affected Count */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Disaster Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none focus:border-red-500"
            >
              <option value="flood">Flood Inundation</option>
              <option value="earthquake">Earthquake</option>
              <option value="fire">Fire / Explosion</option>
              <option value="landslide">Landslide / Mudflow</option>
              <option value="cyclone">Cyclone / Severe Storm</option>
              <option value="other">Other Crisis</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Estimated Affected People
            </label>
            <input
              type="number"
              min="0"
              value={affected}
              onChange={(e) => setAffected(e.target.value)}
              placeholder="Number of persons"
              className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-red-500 placeholder:text-slate-600"
            />
          </div>
        </div>

        {/* Location & GPS */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Incident Location / Landmark
            </label>
            <button
              type="button"
              onClick={handleDetectGPS}
              className="text-[11px] text-red-400 hover:text-red-300 flex items-center gap-1"
            >
              <MapPin size={12} />
              <span>Use Current GPS</span>
            </button>
          </div>
          <input
            type="text"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Ward 150, Bellandur Lake Road, Bengaluru"
            className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-red-500 placeholder:text-slate-600"
          />
        </div>

        {/* Description */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Emergency Description (AI Triage Analysis Input)
          </label>
          <textarea
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe water depth, current, trapped individuals, reported injuries, and medical needs..."
            rows={3}
            className="w-full resize-none rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-red-500 placeholder:text-slate-600"
          />
        </div>

        {/* Submit Button (No emojis, no pill shape, clean command styling) */}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white shadow-md hover:bg-red-500 disabled:opacity-50 transition flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Transmitting Incident to Triage AI...</span>
            </>
          ) : (
            <>
              <Send size={16} />
              <span>Submit Incident to Response Network</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}

export default ReportDisaster;