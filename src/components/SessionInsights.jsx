import { useState, useEffect } from "react";
import api from "../api";
import { Zap, Flag, AlertTriangle } from "lucide-react";

export default function SessionInsights({ year, eventName, sessionType }) {
  const [insights, setInsights] = useState({
    fastestLapDriver: null,
    fastestLapTime: null,
    fastestLapTeam: null,
    totalFinished: 0,
    totalDNF: 0,
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!eventName) return;

    const CACHE_KEY = `f1_insights_${year}_${eventName}_${sessionType}`;
    const cachedData = localStorage.getItem(CACHE_KEY);
    if (cachedData) {
      try { setInsights(JSON.parse(cachedData)); } catch(e){}
    }

    const fetchInsights = async () => {
      setIsLoading(true);
      try {
        const [classRes, fastRes] = await Promise.all([
          api.get(`/classification/${year}/${eventName}/${sessionType}`).catch(() => ({ data: { data: [] } })),
          api.get(`/fastest-laps/${year}/${eventName}/${sessionType}`).catch(() => ({ data: { data: [] } }))
        ]);

        const classification = classRes.data.data || [];
        const fastestLaps = fastRes.data.data || [];

        let fastestDriver = null;
        let fastestTime = null;
        let fastestTeam = null;

        if (fastestLaps.length > 0) {
          // fastestLaps is already sorted ascending by LapTime_Sec from the backend
          const best = fastestLaps[0];
          fastestDriver = best.Driver;
          fastestTeam = best.Team;
          
          const totalSeconds = best.LapTime_Sec;
          const minutes = Math.floor(totalSeconds / 60);
          const seconds = (totalSeconds % 60).toFixed(3);
          fastestTime = `${minutes}:${seconds.padStart(6, "0")}`;
        }

        let finished = 0;
        let dnf = 0;

        classification.forEach(driver => {
          if (driver.Status === "Finished" || (driver.Status && driver.Status.includes("Lap"))) {
            finished++;
          } else {
            dnf++;
          }
        });

        const newInsights = {
          fastestLapDriver: fastestDriver,
          fastestLapTime: fastestTime,
          fastestLapTeam: fastestTeam,
          totalFinished: finished,
          totalDNF: dnf
        };

        setInsights(newInsights);
        localStorage.setItem(CACHE_KEY, JSON.stringify(newInsights));
      } catch (err) {
        console.error("Failed to fetch session insights", err);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchInsights();
  }, [year, eventName, sessionType]);

  const isQuali = sessionType === 'Q' || sessionType === 'SQ';

  return (
    <div className="bg-paper border-[2px] border-ink shadow-xl p-4 relative overflow-hidden group h-fit">
       <div className="absolute top-0 right-0 p-4 opacity-[0.03] text-ink pointer-events-none transition-transform group-hover:scale-110 duration-500">
          <Zap size={100} />
       </div>
       
       <div className="flex items-center gap-2 mb-3">
          <Zap size={12} className="text-racing-hot" />
          <h3 className="font-bold font-mono tracking-[0.15em] text-[10px] text-ink uppercase">
             Session Overview
          </h3>
          {isLoading && (
            <span className="text-[9px] font-mono text-team-accent animate-pulse border border-team-accent/30 px-1.5 py-0.5 rounded-sm bg-team-accent/10 ml-auto">
               SYNCING
            </span>
          )}
       </div>

       <div className="grid grid-cols-2 gap-4 relative z-10">
          <div>
             <div className="font-mono text-[8px] uppercase tracking-[0.15em] text-ink-3 mb-1.5 flex items-center gap-1.5">
                <Flag size={9} /> {isQuali ? "Best Q-Lap" : "Purple Sector"}
             </div>
             {insights.fastestLapDriver ? (
               <>
                 <div className="font-serif text-xl font-medium text-ink leading-none mb-0.5">
                    {insights.fastestLapDriver}
                 </div>
                 <div className="font-mono text-[11px] font-semibold text-team-accent tracking-wider">
                    {insights.fastestLapTime}
                 </div>
               </>
             ) : (
               <div className="font-mono text-[10px] text-ink-3">Awaiting Data</div>
             )}
          </div>

          <div>
             <div className="font-mono text-[8px] uppercase tracking-[0.15em] text-ink-3 mb-1.5 flex items-center gap-1.5">
                <AlertTriangle size={9} /> {isQuali ? "Status" : "Attrition"}
             </div>
             <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                   <span className="font-mono text-[9px] text-ink font-semibold">{isQuali ? "Active" : "Classified"}</span>
                   <span className="font-mono text-[10px] text-ink">{insights.totalFinished}</span>
                </div>
                {!isQuali && (
                  <div className="flex items-center justify-between">
                     <span className="font-mono text-[9px] text-racing font-semibold">DNF</span>
                     <span className="font-mono text-[10px] text-racing">{insights.totalDNF}</span>
                  </div>
                )}
             </div>
          </div>
       </div>
    </div>
  );
}
