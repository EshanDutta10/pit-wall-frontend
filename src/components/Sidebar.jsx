import {
  LayoutDashboard,
  Calendar,
  Trophy,
  Settings,
  Activity,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useStore } from "../store";

export default function Sidebar({ isOpen, close }) {
  const { openSettings } = useStore();

  return (
    <aside
      className={`fixed md:static inset-y-0 left-0 w-64 bg-pitwall-dark border-r border-pitwall-card flex flex-col shrink-0 z-50 transition-transform duration-300 ease-in-out
      ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
    >
      {/* Brand Header */}
      <div className="p-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-pitwall-neon tracking-wider flex items-center gap-2 font-mono">
          <Activity size={28} />
          PIT WALL
        </h1>
        {/* Mobile Close Button */}
        <button
          onClick={close}
          className="md:hidden text-gray-500 hover:text-white bg-black/50 p-1.5 rounded-full"
        >
          <X size={20} />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 space-y-2 mt-4">
        {/* We pass the 'close' function so the menu closes automatically when you click a link! */}
        <NavItem
          icon={<Trophy size={20} />}
          label="World Championship"
          to="/"
          close={close}
        />
        <NavItem
          icon={<LayoutDashboard size={20} />}
          label="Live Telemetry"
          to="/telemetry"
          close={close}
        />
        <NavItem
          icon={<Calendar size={20} />}
          label="Season Schedule"
          to="/schedule"
          close={close}
        />
      </nav>

      {/* User Settings at the bottom */}
      <div className="p-4 border-t border-pitwall-card">
        <button
          onClick={() => {
            openSettings();
            if (close) close(); // Close sidebar on mobile when opening settings
          }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-gray-400 hover:text-white hover:bg-pitwall-card/50 hover:pl-6"
        >
          <Settings size={20} />
          <span className="font-medium">Engineer Settings</span>
        </button>
      </div>
    </aside>
  );
}

// Updated NavItem to accept the close function
function NavItem({ icon, label, to, close }) {
  return (
    <NavLink
      to={to}
      onClick={close}
      className={({
        isActive,
      }) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 
        ${
          isActive
            ? "bg-pitwall-card text-white border-l-4 border-pitwall-neon shadow-[inset_0_0_15px_rgba(var(--color-pitwall-neon),0.1)]"
            : "text-gray-400 hover:text-white hover:bg-pitwall-card/50 hover:pl-6"
        }`}
    >
      {icon}
      <span className="font-medium">{label}</span>
    </NavLink>
  );
}
