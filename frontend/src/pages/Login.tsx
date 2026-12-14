import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Shield, AlertCircle, ArrowRight, Lock, Mail, CheckCircle2 } from "lucide-react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await api.post("/auth/login", { email, password });
      if (response.data.success) {
        login(response.data.data.token, response.data.data.user);
        navigate("/dashboard");
      } else {
        setError(response.data.error || "Authentication failed");
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Network error. Unable to connect to backend server.");
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAccount = (roleEmail: string) => {
    setEmail(roleEmail);
    setPassword("Emergency@2026");
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 text-slate-100">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-red-600/10 border border-red-500/20 text-red-500 shadow-lg">
          <Shield size={28} />
        </div>
        <h2 className="mt-4 text-2xl font-bold tracking-tight text-white">
          Command Center Access
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          AI-Powered Disaster Response & Resource Allocation System
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 shadow-2xl">
          {error && (
            <div className="mb-5 flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-950/40 p-4 text-sm text-red-300">
              <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Official Email
              </label>
              <div className="relative mt-2">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Mail size={16} />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@disasterresponse.gov.in"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-600 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Security Password
              </label>
              <div className="relative mt-2">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Lock size={16} />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-600 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white shadow-md hover:bg-red-500 disabled:opacity-50 transition"
            >
              {loading ? "Authenticating Credentials..." : "Authenticate Session"}
            </button>
          </form>

          {/* Quick Demo Sign-in selector for evaluation */}
          <div className="mt-6 border-t border-slate-800 pt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 text-center mb-3">
              Quick Demo Personas (Auto-Fill)
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => fillDemoAccount("officer.anita@disasterresponse.gov.in")}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-2 text-slate-300 hover:border-slate-700 hover:text-white transition"
              >
                <span>NDRF Authority</span>
                <CheckCircle2 size={13} className="text-red-400" />
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount("admin@disasterresponse.gov.in")}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-2 text-slate-300 hover:border-slate-700 hover:text-white transition"
              >
                <span>Administrator</span>
                <CheckCircle2 size={13} className="text-red-400" />
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount("team.bravo@disasterresponse.gov.in")}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-2 text-slate-300 hover:border-slate-700 hover:text-white transition"
              >
                <span>Rescue Squad</span>
                <CheckCircle2 size={13} className="text-red-400" />
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount("citizen.priya@outlook.com")}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-2 text-slate-300 hover:border-slate-700 hover:text-white transition"
              >
                <span>Citizen User</span>
                <CheckCircle2 size={13} className="text-red-400" />
              </button>
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-slate-500">
            Need citizen portal registration?{" "}
            <Link to="/register" className="font-medium text-red-400 hover:text-red-300 underline">
              Create citizen profile
            </Link>
          </div>
        </div>

        <div className="mt-6 text-center text-xs text-slate-500 space-x-4">
          <Link to="/" className="hover:text-slate-400">Home</Link>
          <span>•</span>
          <Link to="/privacy-policy" className="hover:text-slate-400">Privacy Policy</Link>
          <span>•</span>
          <Link to="/terms-and-conditions" className="hover:text-slate-400">Terms of Service</Link>
        </div>
      </div>
    </div>
  );
}
