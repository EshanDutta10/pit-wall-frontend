import { useState } from "react";
import { X, Save, Database } from "lucide-react";
import { useStore } from "../store";
import api from "../api";

// A quick list of common drivers for the dropdown
const DRIVER_LIST = [
  "VER",
  "NOR",
  "LEC",
  "HAM",
  "RUS",
  "PIA",
  "SAI",
  "ALO",
  "TSU",
  "HUL",
  "GAS",
  "OCO",
  "ALB",
  "STR",
  "BOT",
  "PER",
  "LAW",
  "COL",
  "ANT",
  "HAD",
  "LIN",
  "BEA",
];

export default function SettingsModal() {
  const { isSettingsOpen, closeSettings, setUserData } = useStore();
  // Form State (Pre-filled for easy testing!)
  const [email, setEmail] = useState("eshandutta06@gmail.com");
  const [name, setName] = useState("Eshan");
  const [fav1, setFav1] = useState("VER");
  const [fav2, setFav2] = useState("NOR");
  const [theme, setTheme] = useState("dark_neon");

  // UI State
  const [status, setStatus] = useState("");

  if (!isSettingsOpen) return null;

  const handleSaveToDatabase = async (e) => {
    e.preventDefault();
    setStatus("COMMUNICATING_WITH_SERVER...");

    try {
      // 1. Endpoint 6: Create or Get the User in MySQL
      await api.post("/users", { email, name });

      // 2. Endpoint 7: Update their Preferences
      await api.put(`/users/${email}/preferences`, {
        theme: theme,
        fav_driver_1: fav1,
        fav_driver_2: fav2,
      });

      setStatus("DATA_SAVED_SUCCESSFULLY");

      // NEW: Tell the global Zustand store about the new choices!
      // This instantly updates App.jsx without needing a page refresh.
      const updatedFavs = [];
      if (fav1) updatedFavs.push(fav1);
      if (fav2) updatedFavs.push(fav2);
      setUserData(updatedFavs, theme);

      // Close the modal after a short delay so the user sees the success message
      setTimeout(() => {
        setStatus("");
        closeSettings();
      }, 1500);
    } catch (error) {
      console.error(error);
      setStatus("ERROR: DATABASE_CONNECTION_FAILED");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-pitwall-dark border border-pitwall-card rounded-xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="bg-[#1a1a1a] p-4 border-b border-pitwall-card flex justify-between items-center">
          <h2 className="text-pitwall-neon font-mono font-bold tracking-widest flex items-center gap-2">
            <Database size={18} /> MYSQL CONFIGURATION
          </h2>
          <button
            onClick={closeSettings}
            className="text-gray-500 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSaveToDatabase} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-gray-500 mb-1">
                ENGINEER NAME
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-black border border-pitwall-card rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-pitwall-neon font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-gray-500 mb-1">
                SYSTEM EMAIL
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-black border border-pitwall-card rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-pitwall-neon font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-pitwall-card pt-4">
            <div>
              <label className="block text-xs font-mono text-gray-500 mb-1">
                TARGET DRIVER 1
              </label>
              <select
                value={fav1}
                onChange={(e) => setFav1(e.target.value)}
                className="w-full bg-black border border-pitwall-card rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-pitwall-neon font-mono"
              >
                {DRIVER_LIST.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono text-gray-500 mb-1">
                TARGET DRIVER 2
              </label>
              <select
                value={fav2}
                onChange={(e) => setFav2(e.target.value)}
                className="w-full bg-black border border-pitwall-card rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-pitwall-neon font-mono"
              >
                <option value="">NONE</option>
                {DRIVER_LIST.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-gray-500 mb-1">
              UI THEME CHASSIS
            </label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="w-full bg-black border border-pitwall-card rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-pitwall-neon font-mono"
            >
              <option value="SF-26">SF-26 (Scuderia Ferrari Red)</option>
              <option value="MCL40">MCL40 (McLaren Papaya)</option>
              <option value="W17">W17 (Mercedes Petronas Green)</option>
              <option value="RB22">RB22 (Red Bull Racing Blue)</option>
              <option value="AMR26">AMR26 (Aston Martin Green)</option>
              <option value="A526">A526 (Alpine Blue)</option>
              <option value="FW48">FW48 (Williams Light Blue)</option>
              <option value="VCARB-03">VCARB-03 (Racing Bulls Blue)</option>
              <option value="VF-26">VF-26 (Haas Slate Grey)</option>
              <option value="AUDI-26">AUDI-26 (Audi Sport Red)</option>
              <option value="CADILLAC-V">
                CADILLAC-V (Cadillac Monochromatic)
              </option>
            </select>
          </div>

          {/* Status Message */}
          {status && (
            <div
              className={`text-xs font-mono text-center mt-2 ${status.includes("ERROR") ? "text-red-500" : "text-green-500 animate-pulse"}`}
            >
              {status}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full mt-4 bg-pitwall-card hover:bg-[#333] border border-gray-600 text-white font-mono font-bold py-3 rounded flex items-center justify-center gap-2 transition-colors"
          >
            <Save size={18} /> UPLOAD TO DATABASE
          </button>
        </form>
      </div>
    </div>
  );
}
