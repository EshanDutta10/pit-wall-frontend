import { useState, useEffect } from "react";
import api from "../api";
import { useStore } from "../store";
import { Crosshair, AlertCircle } from "lucide-react";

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

export default function TrackedTargets({ year, eventName, sessionType }) {
  const { savedFavorites } = useStore();
  const [targetData, setTargetData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!eventName || savedFavorites.length === 0) return;

    const CACHE_KEY = `f1_targets_${year}_${eventName}_${sessionType}_${savedFavorites.join("-")}`;
    const cachedData = localStorage.getItem(CACHE_KEY);
    if (cachedData) {
      try {
        setTargetData(JSON.parse(cachedData));
      } catch (e) {
        console.error("Cache parsing error", e);
      }
    }

    const fetchTargetData = async () => {
      setIsLoading(true);
      try {
        // Fetch both classification and fastest laps concurrently
        const [classRes, fastRes] = await Promise.all([
          api.get(`/classification/${year}/${eventName}/${sessionType}`).catch(() => ({ data: { data: [] } })),
          api.get(`/fastest-laps/${year}/${eventName}/${sessionType}`).catch(() => ({ data: { data: [] } }))
        ]);

        const classification = classRes.data.data || [];
        const fastestLaps = fastRes.data.data || [];

        const combinedData = savedFavorites.map(driverCode => {
          const classData = classification.find(d => d.Abbreviation === driverCode) || {};
          const fastData = fastestLaps.find(d => d.Driver === driverCode) || {};
          
          // Get best Q time if available
          const qTimes = [classData.Q1, classData.Q2, classData.Q3].filter(t => t);
          const bestQ = qTimes.length > 0 ? qTimes[qTimes.length - 1] : null;

          return {
            code: driverCode,
            position: classData.Position || "NC",
            status: classData.Status || "Unknown",
            points: classData.Points || 0,
            team: classData.TeamName || fastData.Team || "Unknown",
            fastestLap: fastData.LapTime_Sec ? formatLapTime(fastData.LapTime_Sec) : "NO TIME",
            qTime: bestQ ? formatLapTime(bestQ) : null
          };
        });

        setTargetData(combinedData);
        localStorage.setItem(CACHE_KEY, JSON.stringify(combinedData));
      } catch (err) {
        console.error("Failed to fetch target data", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTargetData();
  }, [year, eventName, sessionType, savedFavorites]);

  const formatLapTime = (time) => {
    if (typeof time === "string") return time; // Already formatted
    const totalSeconds = time;
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = (totalSeconds % 60).toFixed(3);
    return `${minutes}:${seconds.padStart(6, "0")}`;
  };

  if (savedFavorites.length === 0) {
    return (
      <div className="flex flex-col bg-paper relative overflow-hidden items-center justify-center p-8 text-center border-[2px] border-ink">
        <Crosshair size={32} className="text-ink-3 mb-4" />
        <h3 className="font-serif text-xl text-ink mb-2">No Targets Tracked</h3>
        <p className="font-mono text-[10px] text-ink-3 uppercase tracking-[0.15em] leading-relaxed">
          Open the Engineer Config to set your high-priority driver targets for live session tracking.
        </p>
      </div>
    );
  }

  const isQuali = sessionType === 'Q' || sessionType === 'SQ';

  return (
    <div className="flex flex-col bg-paper relative overflow-hidden border-[2px] border-ink shadow-xl h-fit">
      <div className="bg-carbon p-4 border-b border-rule-light flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
          <Crosshair size={14} className="text-team-accent" />
          <h3 className="font-bold font-mono tracking-[0.15em] text-[11px] text-ink uppercase">
            Target Tracking
          </h3>
        </div>
        {isLoading && (
          <span className="text-[9px] font-mono text-team-accent animate-pulse border border-team-accent/30 px-1.5 py-0.5 rounded-sm bg-team-accent/10">
            SYNCING
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col gap-4 overflow-y-auto max-h-[500px]">
        {isLoading && targetData.length === 0 ? (
          <div className="flex items-center justify-center font-mono text-ink-3 text-xs tracking-widest uppercase animate-pulse py-12 text-center border-[2px] border-ink border-dashed">
            ACQUIRING TARGET DATA...
          </div>
        ) : (
          targetData.map((target, idx) => {
            const teamColor = TEAM_COLORS[target.team] || "#444";
            
            return (
              <div key={idx} className="bg-paper-2 border-[2px] border-ink relative overflow-hidden group">
                 <div className="absolute top-0 left-0 bottom-0 w-1 bg-[var(--team-color)]" style={{ '--team-color': teamColor }}></div>
                 
                 <div className="p-4 flex flex-col gap-3">
                    <div className="flex justify-between items-center border-b border-rule-light pb-3">
                       <div className="flex items-center gap-3">
                          <span className="font-serif text-2xl font-medium text-ink tracking-tight leading-none">{target.code}</span>
                          <span className="font-mono text-[8px] uppercase tracking-[0.1em] font-bold text-white px-1.5 py-0.5" style={{ backgroundColor: teamColor }}>
                             {target.team}
                          </span>
                       </div>
                       <div className="text-right">
                          <span className="font-mono text-[22px] font-bold text-ink tabular-nums leading-none">P{target.position}</span>
                       </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                       <div>
                          <div className="font-mono text-[8px] uppercase tracking-[0.15em] text-ink-3 mb-0.5">
                             {isQuali ? "Best Q-Lap" : "Session Best"}
                          </div>
                          <div className="font-mono text-xs font-semibold text-team-accent tabular-nums">
                             {isQuali ? (target.qTime || "---") : target.fastestLap}
                          </div>
                       </div>
                       <div className="text-right">
                          <div className="font-mono text-[8px] uppercase tracking-[0.15em] text-ink-3 mb-0.5">
                             {isQuali ? "Status" : "Points"}
                          </div>
                          <div className="font-mono text-xs font-semibold text-ink tabular-nums">
                             {isQuali ? target.status : (target.points > 0 ? `+${target.points} PTS` : "0 PTS")}
                          </div>
                       </div>
                    </div>
                 </div>
              </div>
            );
          })
        )}
        
        {targetData.length > 0 && targetData.every(t => t.position === "NC") && !isLoading && (
          <div className="bg-carbon-2 border border-rule-light p-3 flex items-start gap-2 text-ink-3">
             <AlertCircle size={12} className="shrink-0 mt-0.5" />
             <div className="font-mono text-[8px] uppercase tracking-[0.15em] leading-relaxed">
                Targets have not recorded official data for this session yet.
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
