import {
  LayoutDashboard,
  Calendar,
  Trophy,
  Settings,
  Activity,
  X,
  Moon,
  Sun,
  Globe
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useStore } from "../store";

export default function Sidebar({ isOpen, close }) {
  const { openSettings, colorMode, toggleColorMode } = useStore();

  return (
    <aside
      className={`fixed md:static inset-y-0 left-0 w-64 bg-carbon border-r-2 border-ink flex flex-col shrink-0 z-50 transition-all duration-300 ease-in-out
      ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
    >
      {/* Brand Header */}
      <div className="p-6 flex justify-between items-center border-b border-rule-light">
        <h1 className="text-2xl font-bold text-ink tracking-wider flex items-center gap-2 font-serif italic">
          <svg width="24" height="16" viewBox="0 0 24 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="flex-shrink-0">
            <rect width="24" height="16" className="fill-ink"/>
            <path d="M0 0H4V4H0V0ZM8 0H12V4H8V0ZM16 0H20V4H16V0ZM4 4H8V8H4V4ZM12 4H16V8H12V4ZM20 4H24V8H20V4ZM0 8H4V12H0V8ZM8 8H12V12H8V8ZM16 8H20V12H16V8ZM4 12H8V16H4V12ZM12 12H16V16H12V12ZM20 12H24V16H20V12Z" className="fill-paper"/>
          </svg>
          PIT WALL
        </h1>
        {/* Mobile Close Button */}
        <button
          onClick={close}
          className="md:hidden text-ink-3 hover:text-ink bg-carbon-2 p-1.5 rounded-sm border border-rule-light"
        >
          <X size={20} />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 space-y-2 mt-6">
        <NavItem
          icon={<Trophy size={16} />}
          label="Championship"
          to="/"
          close={close}
        />
        <NavItem
          icon={<LayoutDashboard size={16} />}
          label="Telemetry"
          to="/telemetry"
          close={close}
        />
        <NavItem
          icon={<Calendar size={16} />}
          label="Schedule"
          to="/schedule"
          close={close}
        />
        <NavItem
          icon={<Globe size={16} />}
          label="Paddock Intel"
          to="/paddock"
          close={close}
        />
      </nav>

      {/* User Settings at the bottom */}
      <div className="p-4 border-t border-rule-light flex flex-col gap-2">
        <button
          onClick={toggleColorMode}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-none transition-all duration-200 text-ink-2 hover:text-ink hover:bg-paper font-mono text-[11px] uppercase tracking-widest border border-transparent hover:border-rule-light"
        >
          {colorMode === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          <span className="font-semibold">{colorMode === "dark" ? "Light Mode" : "Dark Mode"}</span>
        </button>
        <button
          onClick={() => {
            openSettings();
            if (close) close();
          }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-none transition-all duration-200 text-ink-2 hover:text-ink hover:bg-paper font-mono text-[11px] uppercase tracking-widest border border-transparent hover:border-rule-light"
        >
          <Settings size={16} />
          <span className="font-semibold">Engineer Config</span>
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
      }) => `flex items-center gap-3 px-4 py-3 rounded-none transition-all duration-200 font-mono text-[12px] tracking-[0.15em] uppercase font-semibold border-l-4
        ${
          isActive
            ? "bg-paper text-ink border-team-accent"
            : "text-ink-2 border-transparent hover:text-ink hover:bg-paper hover:border-rule-light"
        }`}
    >
      {icon}
      <span>{label}</span>
    </NavLink>
  );
}
