import { useState, useEffect } from "react";
import api from "../api";
import { Trophy, Users, Activity, Crown } from "lucide-react";

// Updated to catch all variations of API team names
const TEAM_COLORS = {
  "Red Bull": "#3671C6",
  "Red Bull Racing": "#3671C6",
  Ferrari: "#E8002D",
  Mercedes: "#27F4D2",
  McLaren: "#FF8000",
  "Aston Martin": "#229971",
  Alpine: "#0093CC",
  "Alpine F1 Team": "#0093CC",
  Williams: "#64C4FF",
  "RB F1 Team": "#6692FF",
  RB: "#6692FF",
  "Haas F1 Team": "#B6BABD",
  Audi: "#F50537",
  Cadillac: "#FFFFFF",
};

const TEAM_LOGO_EXTENSIONS = {
  Ferrari: "svg",
  "Aston Martin": "svg",
  "Red Bull Racing": "svg",
  "Red Bull": "svg",
};

export default function Championship() {
  const [view, setView] = useState("drivers");
  const [standings, setStandings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStandings = async () => {
      setIsLoading(true);
      try {
        const response = await api.get(`/standings/${view}/2026`);
        setStandings(response.data.standings || []);
      } catch (error) {
        console.error(`Error fetching ${view} standings:`, error);
        setStandings([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStandings();
  }, [view]);

  const maxPoints = standings.length > 0 ? Number(standings[0].Points) : 1;

  return (
    // FIX 2: Removed max-w-5xl, added w-full, flex-1, and min-h-0 to force full page utilization
    <div className="animate-in fade-in zoom-in-95 duration-500 h-full flex flex-col w-full flex-1 min-h-0">
      {/* Tech-Heavy Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 gap-4 shrink-0">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-4xl font-bold tracking-tight text-white">
              2026 WORLD CHAMPIONSHIP
            </h2>

            {/* Live Sync Badge */}
            <div className="hidden md:flex items-center gap-1.5 px-2 py-1 bg-green-500/10 border border-green-500/30 rounded text-green-500 font-mono text-xs">
              <Activity size={12} className="animate-pulse" />
              <span>SYNCED</span>
            </div>
          </div>
          <p className="text-pitwall-neon font-mono tracking-widest text-sm">
            OFFICIAL FIA STANDINGS DATABASE
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex bg-pitwall-black rounded-lg border border-pitwall-card p-1">
          <button
            onClick={() => setView("drivers")}
            className={`flex items-center gap-2 px-6 py-2 rounded text-sm font-bold font-mono transition-all ${view === "drivers" ? "bg-pitwall-card text-white shadow-md" : "text-gray-500 hover:text-gray-300"}`}
          >
            <Trophy size={16} /> WDC
          </button>
          <button
            onClick={() => setView("constructors")}
            className={`flex items-center gap-2 px-6 py-2 rounded text-sm font-bold font-mono transition-all ${view === "constructors" ? "bg-pitwall-card text-white shadow-md" : "text-gray-500 hover:text-gray-300"}`}
          >
            <Users size={16} /> WCC
          </button>
        </div>
      </div>

      {/* Main Data Container */}
      {/* FIX 1: Added overflow-hidden to the wrapper, and overflow-y-auto to the table container inside */}
      <div className="bg-pitwall-dark border border-pitwall-card rounded-xl overflow-hidden shadow-2xl flex-1 flex flex-col min-h-0 relative">
        {/* Subtle grid background overlay for tech feel */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] pointer-events-none"></div>

        {isLoading ? (
          <div className="flex-1 flex items-center justify-center font-mono text-pitwall-neon animate-pulse">
            CALCULATING_CHAMPIONSHIP_POINTS...
          </div>
        ) : standings.length === 0 ? (
          <div className="flex-1 flex items-center justify-center font-mono text-gray-500">
            AWAITING TELEMETRY FROM ROUND 01
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-pitwall-card">
            <table className="w-full text-left border-collapse relative">
              {/* Sticky Header so it stays visible while scrolling */}
              <thead className="sticky top-0 z-20 bg-[#141414] shadow-md border-b border-pitwall-card">
                <tr className="text-xs text-gray-500 font-mono tracking-widest">
                  <th className="py-4 pl-6 w-24">POS</th>
                  <th className="py-4 px-4">
                    {view === "drivers"
                      ? "DRIVER IDENTIFIER"
                      : "CONSTRUCTOR ENTITY"}
                  </th>
                  <th className="py-4 px-4 hidden md:table-cell text-center">
                    RACE WINS
                  </th>
                  <th className="py-4 pr-8 text-right">TOTAL PTS</th>
                </tr>
              </thead>

              <tbody>
                {standings.map((row, index) => {
                  const points = Number(row.Points);
                  const widthPercentage = Math.max(
                    (points / maxPoints) * 100,
                    1.5,
                  );
                  const teamColor = TEAM_COLORS[row.TeamName] || "#444444";
                  const isLeader = index === 0;

                  // Determine image source
                  const imageSrc =
                    view === "drivers"
                      ? `/drivers/${row.DriverName}.png`
                      : `/logos/${row.TeamName}.${TEAM_LOGO_EXTENSIONS[row.TeamName] || "png"}`;

                  return (
                    <tr
                      key={index}
                      className={`group border-b border-pitwall-card/30 transition-colors ${isLeader ? "bg-pitwall-card/10" : "hover:bg-pitwall-card/40"}`}
                    >
                      {/* Position */}
                      <td className="py-5 pl-6">
                        <div className="flex items-center gap-2">
                          <span className="text-gray-600 font-mono text-sm">
                            [
                          </span>
                          <span
                            className={`font-mono text-lg font-bold ${isLeader ? "text-pitwall-neon" : "text-gray-400"}`}
                          >
                            P
                            {String(row.Position || index + 1).padStart(2, "0")}
                          </span>
                          <span className="text-gray-600 font-mono text-sm">
                            ]
                          </span>
                        </div>
                      </td>

                      {/* Name & Dominance Bar Container */}
                      <td className="py-3 px-4 min-w-[300px]">
                        <div className="relative w-full h-14 flex items-center px-4 rounded-lg overflow-hidden">
                          {/* THE NEW DOMINANCE BAR: Using a background gradient instead of absolute positioning */}
                          <div
                            className="absolute inset-0 opacity-10 transition-all duration-1000 ease-out"
                            style={{
                              background: `linear-gradient(90deg, ${teamColor} ${widthPercentage}%, transparent ${widthPercentage}%)`,
                            }}
                          ></div>

                          {/* Content stays perfectly aligned inside the relative div */}
                          <div className="relative z-10 flex items-center gap-4">
                            <div
                              className="w-1 h-8 rounded-full shadow-[0_0_10px_currentColor]"
                              style={{
                                backgroundColor: teamColor,
                                color: teamColor,
                              }}
                            ></div>

                            <div className="w-10 h-10 rounded-full bg-black border border-gray-700 overflow-hidden flex items-center justify-center shrink-0">
                              <img
                                src={imageSrc}
                                className={`w-full h-full object-cover ${view === "constructors" ? "p-1.5 object-contain" : "mt-1"}`}
                                onError={(e) => {
                                  e.target.style.display = "none";
                                  e.target.parentElement.innerHTML =
                                    '<div class="text-[8px] text-gray-500 font-mono">ID_01</div>';
                                }}
                              />
                            </div>

                            <div className="flex flex-col">
                              <span className="text-lg font-bold text-white flex items-center gap-2">
                                {view === "drivers"
                                  ? row.DriverName
                                  : row.TeamName}
                                {isLeader && (
                                  <Crown
                                    size={14}
                                    className="text-yellow-500"
                                  />
                                )}
                              </span>
                              {view === "drivers" && (
                                <span className="text-xs text-gray-500 font-mono uppercase tracking-tighter">
                                  {row.TeamName}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Wins */}
                      <td className="py-4 px-4 hidden md:table-cell text-center">
                        <span
                          className={`font-mono px-3 py-1 rounded border border-pitwall-card bg-black/40 ${row.Wins > 0 ? "text-white" : "text-gray-600"}`}
                        >
                          {row.Wins || 0}
                        </span>
                      </td>

                      {/* Points */}
                      <td className="py-4 pr-8 text-right">
                        <div className="flex flex-col items-end">
                          <span
                            className={`font-mono text-2xl font-bold ${isLeader ? "text-pitwall-neon" : "text-white"}`}
                          >
                            {points}
                          </span>
                          {!isLeader && (
                            <span className="text-[10px] font-mono text-red-500/70">
                              Δ -{maxPoints - points}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
