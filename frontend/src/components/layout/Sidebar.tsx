import React from "react";
import {
  LayoutDashboard,
  Waves,
  ShieldAlert,
  Package,
  Target,
  Hospital,
  Tent,
  BarChart3,
  MapPin,
  Shield,
  LogOut,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const menuItems = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    path: "/dashboard",
  },
  {
    name: "Emergency Reports",
    icon: ShieldAlert,
    path: "/emergency",
  },
  {
    name: "Allocations & Dispatch",
    icon: Target,
    path: "/allocations",
  },
  {
    name: "Disasters Registry",
    icon: Waves,
    path: "/disasters",
  },
  {
    name: "Resources Inventory",
    icon: Package,
    path: "/resources",
  },
  {
    name: "Shelters",
    icon: Tent,
    path: "/shelters",
  },
  {
    name: "Hospitals & ICU",
    icon: Hospital,
    path: "/hospitals",
  },
  {
    name: "Analytics & Reports",
    icon: BarChart3,
    path: "/analytics",
  },
];

function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-slate-800 bg-slate-950 text-white flex flex-col justify-between">
      <div>
        {/* Logo */}
        <div className="flex h-20 items-center border-b border-slate-800 px-6">
          <div className="mr-3 flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 shadow-md">
            <Shield size={20} className="text-white" />
          </div>

          <div>
            <h1 className="text-xs font-bold tracking-wider text-white">
              DISASTER RESPONSE
            </h1>
            <p className="text-[10px] text-slate-400 font-mono">
              COMMAND CENTER
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1">
          <p className="mb-2.5 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Operations Console
          </p>

          <div className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium transition ${
                      isActive
                        ? "bg-red-600 text-white shadow-lg shadow-red-950/40"
                        : "text-slate-300 hover:bg-slate-900 hover:text-white"
                    }`
                  }
                >
                  <Icon size={16} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>
      </div>

      {/* User Session & Status */}
      <div className="p-4 border-t border-slate-800 space-y-3">
        <div className="flex items-center justify-between rounded-lg bg-slate-900/80 p-3 border border-slate-800">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">
              {user?.full_name || "Guest Officer"}
            </p>
            <p className="text-[10px] font-mono text-slate-400 uppercase">
              Role: {user?.role || "Citizen"}
            </p>
          </div>
          <button
            onClick={handleLogout}
            title="Sign out of Command Center"
            className="rounded p-1.5 text-slate-500 hover:bg-slate-800 hover:text-red-400 transition"
          >
            <LogOut size={15} />
          </button>
        </div>

        <div className="flex items-center gap-2 px-2 text-[11px] text-slate-400">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>System Online • Sector Active</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
