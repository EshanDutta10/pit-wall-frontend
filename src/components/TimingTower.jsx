import { useState, useEffect } from "react";
import api from "../api";
import { useStore } from "../store";
import { Info } from "lucide-react";

const TEAM_COLORS = {
  "Red Bull Racing": "#3671C6",
  Ferrari: "#E8002D",
  Mercedes: "#27F4D2",
  McLaren: "#FF8000",
  "Aston Martin": "#229971",
  Alpine: "#0093CC",
  Williams: "#64C4FF",
  RB: "#6692FF",
  "Racing Bulls": "#6692FF",
  "Haas F1 Team": "#B6BABD",
  Audi: "#F50537",
  Cadillac: "#FFFFFF",
};

const TEAM_LOGO_EXTENSIONS = {
  Ferrari: "svg",
  "Aston Martin": "svg",
  "Red Bull Racing": "svg",
};

export default function TimingTower({ year, eventName, sessionType }) {
  const [standings, setStandings] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { highlighted, toggleHighlight } = useStore();

  useEffect(() => {
    if (!eventName) return;

    const CACHE_KEY = `f1_standings_${year}_${eventName}_${sessionType}`;
    const cachedData = localStorage.getItem(CACHE_KEY);
    
    if (cachedData) {
      try {
        setStandings(JSON.parse(cachedData));
      } catch (e) {
        console.error("Cache parsing error", e);
      }
    }

    const fetchStandings = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await api.get(
          `/classification/${year}/${eventName}/${sessionType}`,
        );
        setStandings(response.data.data);
        localStorage.setItem(CACHE_KEY, JSON.stringify(response.data.data));
      } catch (err) {
        setError("DATA UNAVAILABLE: Session pending or canceled.");
        if (!cachedData) setStandings([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStandings();
  }, [year, eventName, sessionType]);

  // 1. We keep checking for 'S', but we output the label 'SPRINT'
  let sessionLabel = "RACE";
  if (sessionType === "Q") sessionLabel = "QUALI";
  if (sessionType === "S") sessionLabel = "SPRINT"; // <-- Reverted to 'S'
  if (sessionType === "SQ") sessionLabel = "SPRINT QUALI";

  // 2. NEW: A boolean that is only true if we are looking at a Race or a Sprint
  const showPoints = sessionType === "R" || sessionType === "S";

  const calculatePoints = (driver, currentSession) => {
    // 1. Force the points to be a real JavaScript number, defaulting to 0 if null/undefined
    let pts = Number(driver.Points) || 0;

    // 2. If it's a Sprint, aggressively calculate the top 8 regardless of what the API says
    if (currentSession === "S") {
      const pos = parseInt(driver.Position);

      // Check if pos is a valid number between 1 and 8
      if (!isNaN(pos) && pos >= 1 && pos <= 8) {
        pts = 9 - pos;
      } else {
        // If they finished 9th or below, or DNF'd, they get 0
        pts = 0;
      }
    }

    // 3. Return the formatted string
    return pts > 0 ? `+${pts}` : "0";
  };

  return (
    <div className="h-full flex flex-col bg-pitwall-dark rounded-xl border border-pitwall-card overflow-hidden">
      <div className="bg-[#1a1a1a] p-4 border-b border-pitwall-card flex justify-between items-center">
        <div className="flex items-center gap-2 group relative">
          <h3 className="font-bold tracking-widest text-sm text-gray-300">
            TIMING TOWER
          </h3>
          {isLoading && (
            <span className="text-[10px] font-mono text-pitwall-neon animate-pulse border border-pitwall-neon/30 px-1 rounded">
              SYNCING
            </span>
          )}
          <Info
            size={14}
            className="text-gray-500 cursor-help hover:text-pitwall-neon transition-colors"
          />
          <div className="absolute left-full ml-2 w-48 p-2 bg-pitwall-card border border-gray-600 rounded text-xs text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-lg">
            Click up to 2 drivers to highlight their live telemetry deltas.
          </div>
        </div>

        <span className="text-xs font-mono text-pitwall-neon">
          {sessionLabel}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-pitwall-card">
        {isLoading && standings.length === 0 ? (
          <div className="h-full flex items-center justify-center font-mono text-gray-500 animate-pulse">
            LOADING_TELEMETRY...
          </div>
        ) : error && standings.length === 0 ? (
          <div className="h-full flex items-center justify-center font-mono text-red-500/70 text-sm text-center px-4">
            {error}
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-xs text-gray-500 font-mono border-b border-pitwall-card/50">
                <th className="pb-2 pl-2 w-12">POS</th>
                <th className="pb-2">DRIVER</th>
                {/* 4. Conditionally render the PTS header */}
                {showPoints && <th className="pb-2 text-right pr-2">PTS</th>}
              </tr>
            </thead>
            <tbody>
              {standings.map((driver) => (
                <tr
                  key={driver.DriverNumber}
                  onClick={() => toggleHighlight(driver.Abbreviation)}
                  className={`border-b cursor-pointer transition-all font-mono text-sm
                    ${
                      highlighted.includes(driver.Abbreviation)
                        ? "bg-pitwall-card/80 border-l-2 border-l-pitwall-neon shadow-[inset_0_0_15px_rgba(224,4,0,0.1)]"
                        : "border-pitwall-card/30 hover:bg-pitwall-card/40"
                    }`}
                >
                  <td className="py-3 pl-2 text-gray-400">
                    {driver.Position || "NC"}
                  </td>

                  <td className="py-3 flex items-center gap-3">
                    <div
                      className="w-1 h-8 rounded-full shrink-0"
                      style={{
                        backgroundColor:
                          TEAM_COLORS[driver.TeamName] || "#E00400",
                      }}
                    ></div>
                    <img
                      src={`/logos/${driver.TeamName}.${TEAM_LOGO_EXTENSIONS[driver.TeamName] || "png"}`}
                      alt={driver.TeamName}
                      className="w-8 h-8 object-contain opacity-80 mix-blend-screen"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                    <div className="flex flex-col">
                      <span className="text-white font-bold">
                        {driver.Abbreviation}
                      </span>
                      <span className="text-xs text-gray-500 font-sans font-normal truncate max-w-[100px]">
                        {driver.TeamName}
                      </span>
                    </div>
                  </td>

                  {/* 5. Conditionally render the exact points */}
                  {showPoints && (
                    <td className="py-3 text-right pr-2 text-pitwall-neon">
                      {calculatePoints(driver, sessionType)}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
