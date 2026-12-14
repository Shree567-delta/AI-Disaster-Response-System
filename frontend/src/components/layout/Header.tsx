import React from "react";
import { Bell, Search, UserCircle, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

function Header() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="fixed left-64 right-0 top-0 z-30 flex h-20 items-center justify-between border-b border-slate-800 bg-slate-950/95 backdrop-blur px-8 text-white">
      {/* Left Title */}
      <div>
        <h2 className="text-base font-bold text-white">
          Disaster Command & Coordination Center
        </h2>
        <p className="text-xs text-slate-400">
          Bengaluru Basin Flood Management Sector • Real-time Triage
        </p>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Quick Report Emergency Button */}
        <Link
          to="/emergency"
          className="rounded-lg border border-red-500/40 bg-red-950/30 px-3.5 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-900/40 transition"
        >
          + File Incident
        </Link>

        {/* User Session */}
        <div className="flex items-center gap-3 border-l border-slate-800 pl-4">
          <UserCircle size={28} className="text-slate-400" />
          <div className="hidden sm:block text-left">
            <p className="text-xs font-semibold text-white truncate max-w-[150px]">
              {user?.full_name || "Guest Observer"}
            </p>
            <p className="text-[10px] font-mono text-red-400 uppercase">
              {user?.role ? `${user.role.toUpperCase()} LEVEL` : "PUBLIC ACCESS"}
            </p>
          </div>

          {isAuthenticated ? (
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="rounded-lg border border-slate-800 p-2 text-slate-400 hover:bg-slate-900 hover:text-white transition"
            >
              <LogOut size={16} />
            </button>
          ) : (
            <Link
              to="/login"
              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500 transition"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
