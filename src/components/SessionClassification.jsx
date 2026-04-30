import { useState, useEffect } from "react";
import api from "../api";
import { useStore } from "../store";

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

export default function SessionClassification({ year, eventName, sessionType }) {
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { highlighted } = useStore();

  useEffect(() => {
    if (!eventName) return;

    const CACHE_KEY = `f1_classification_${year}_${eventName}_${sessionType}`;
    const cachedData = localStorage.getItem(CACHE_KEY);
    
    if (cachedData) {
      try {
        setResults(JSON.parse(cachedData));
      } catch (e) {
        console.error("Cache parsing error", e);
      }
    }

    const fetchClassification = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await api.get(
          `/classification/${year}/${eventName}/${sessionType}`
        );
        
        // Ensure data is sorted by Position
        const data = response.data.data.sort((a, b) => {
           if (a.Position === null) return 1;
           if (b.Position === null) return -1;
           return a.Position - b.Position;
        });

        setResults(data);
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      } catch (err) {
        setError("SESSION DATA UNAVAILABLE: Classification not yet published.");
        if (!cachedData) setResults([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchClassification();
  }, [year, eventName, sessionType]);

  const getSessionName = (type) => {
    switch (type) {
      case "R": return "Race Classification";
      case "Q": return "Qualifying Results";
      case "S": return "Sprint Results";
      case "SQ": return "Sprint Shootout";
      default: return "Session Classification";
    }
  };

  return (
    <div className="h-full flex flex-col bg-paper relative overflow-hidden">
      <div className="bg-carbon p-4 border-b border-rule-light flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
          <h3 className="font-bold font-mono tracking-[0.15em] text-[11px] text-ink uppercase">
            {getSessionName(sessionType)}
          </h3>
          {isLoading && (
            <span className="text-[9px] font-mono text-team-accent animate-pulse border border-team-accent/30 px-1.5 py-0.5 rounded-sm bg-team-accent/10">
              SYNCING
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-0 relative z-0">
        {isLoading && results.length === 0 ? (
          <div className="h-full flex items-center justify-center font-mono text-ink-3 text-xs tracking-widest uppercase animate-pulse p-8 text-center">
            AWAITING FIA STEWARDS DECISION...
          </div>
        ) : error && results.length === 0 ? (
          <div className="h-full flex items-center justify-center font-mono text-racing text-xs tracking-widest uppercase p-8 text-center">
            {error}
          </div>
        ) : results.length === 0 ? (
          <div className="h-full flex items-center justify-center font-mono text-ink-3 text-xs tracking-widest uppercase p-8 text-center">
            WAITING FOR SESSION TO CONCLUDE
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead className="bg-paper-2 sticky top-0 z-10 shadow-sm border-b border-rule-light">
               <tr>
                  <th className="py-3 px-4 font-mono text-[9px] font-bold tracking-[0.2em] text-ink-3 uppercase w-12">Pos</th>
                  <th className="py-3 px-4 font-mono text-[9px] font-bold tracking-[0.2em] text-ink-3 uppercase">Driver</th>
                  <th className="py-3 px-4 font-mono text-[9px] font-bold tracking-[0.2em] text-ink-3 uppercase">Status</th>
                  <th className="py-3 px-4 font-mono text-[9px] font-bold tracking-[0.2em] text-ink-3 uppercase text-right">Pts</th>
               </tr>
            </thead>
            <tbody>
              {results.map((row, index) => {
                const isFav = highlighted.includes(row.Abbreviation);
                const opacityClass = (highlighted.length > 0 && !isFav) ? "opacity-30" : "opacity-100";
                const teamColor = TEAM_COLORS[row.TeamName] || "#444";
                
                return (
                  <tr 
                    key={index} 
                    className={`border-b border-rule-light hover:bg-paper-2 transition-all ${opacityClass} relative group`}
                    style={{ '--team-color': teamColor }}
                  >
                    <td className="py-3 px-4 font-mono text-[11px] font-bold text-ink relative">
                       <div className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--team-color)] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                       {row.Position ? String(Math.floor(row.Position)).padStart(2, '0') : "NC"}
                    </td>
                    <td className="py-3 px-4">
                       <div className="flex items-center gap-2">
                          <span className="font-serif text-[15px] font-medium text-ink tracking-tight">{row.Abbreviation}</span>
                          <span className="font-mono text-[8px] text-paper px-1.5 py-0.5 tracking-wider uppercase font-bold" style={{ backgroundColor: teamColor }}>
                             {row.TeamName}
                          </span>
                       </div>
                    </td>
                    <td className="py-3 px-4">
                       <span className={`font-mono text-[9px] tracking-wider uppercase font-semibold ${row.Status === "Finished" || row.Status?.includes("Lap") ? "text-ink-2" : "text-racing"}`}>
                          {row.Status}
                       </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[12px] font-bold text-ink text-right">
                       {row.Points > 0 ? `+${row.Points}` : "-"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
