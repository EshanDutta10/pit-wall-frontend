import { useState, useEffect } from "react";
import api from "../api";
import { Trophy, Users, Crown } from "lucide-react";

import { TEAM_COLORS, TEAM_LOGO_EXTENSIONS } from "../utils/constants";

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

  return (
    <div className="w-full max-w-[1440px] mx-auto animate-[fadeUpSlow_1s_ease_both]">
      {/* Editorial Header */}
      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b-2 border-ink pb-6">
        <div>
          <div className="font-mono text-[10px] font-semibold tracking-[0.24em] uppercase text-racing mb-4">
            § 01 · World Championship
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-ink leading-none">
            {view === "drivers" ? "Drivers'" : "Constructors'"} <em className="italic font-normal text-racing">Standings</em>
          </h1>
          <p className="font-sans text-sm text-ink-3 mt-3 max-w-md">
            Official FIA telemetry database for the 2026 season. Real-time championship points and relative gaps.
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex bg-paper border-[2px] border-ink overflow-hidden p-0.5">
          <button
            onClick={() => setView("drivers")}
            className={`flex items-center gap-2 px-6 py-2.5 text-[10px] font-semibold font-mono tracking-[0.15em] uppercase transition-all ${
              view === "drivers" ? "bg-ink text-paper border-b-2 border-team-accent shadow-sm" : "text-ink hover:bg-carbon-2 hover:text-ink-2 border-b-2 border-transparent"
            }`}
          >
            <Trophy size={14} /> WDC
          </button>
          <button
            onClick={() => setView("constructors")}
            className={`flex items-center gap-2 px-6 py-2.5 text-[10px] font-semibold font-mono tracking-[0.15em] uppercase transition-all ${
              view === "constructors" ? "bg-ink text-paper border-b-2 border-team-accent shadow-sm" : "text-ink hover:bg-carbon-2 hover:text-ink-2 border-b-2 border-transparent"
            }`}
          >
            <Users size={14} /> WCC
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="border-[2px] border-ink bg-paper shadow-xl">
        {isLoading ? (
          <div className="p-20 flex justify-center items-center font-mono text-xs tracking-widest text-ink-3 uppercase animate-pulse">
            CALCULATING_CHAMPIONSHIP_POINTS...
          </div>
        ) : standings.length === 0 ? (
          <div className="p-20 flex justify-center items-center font-mono text-xs tracking-widest text-ink-3 uppercase">
            AWAITING TELEMETRY FROM ROUND 01
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-rule-light">
            
            {/* Split the standings into columns for a dense, editorial look */}
            {Array.from({ length: Math.ceil(standings.length / (view === "drivers" ? 10 : 5)) }).map((_, colIndex) => {
              const colItems = standings.slice(colIndex * (view === "drivers" ? 10 : 5), (colIndex + 1) * (view === "drivers" ? 10 : 5));
              
              if (colItems.length === 0) return null;

              return (
                <div key={colIndex} className="flex flex-col bg-paper">
                  {colItems.map((row, index) => {
                    const actualPos = (colIndex * (view === "drivers" ? 10 : 5)) + index + 1;
                    const points = Number(row.Points);
                    const teamName = row.TeamName || "Unknown";
                    const teamColor = TEAM_COLORS[teamName] || "#444444";
                    const isLeader = actualPos === 1;

                    return view === "drivers" ? (
                      <div
                        key={index}
                        className={`group grid grid-cols-[32px_1fr_auto] items-center gap-3 p-4 border-b border-rule-light relative transition-all opacity-0 animate-[rowSlide_0.6s_cubic-bezier(.25,.9,.3,1)_both] hover:bg-paper-2 hover:translate-x-[3px]`}
                        style={{
                          "--team-color": teamColor,
                          animationDelay: `${index * 0.08}s`
                        }}
                      >
                        {/* Team color bar indicator */}
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--team-color)]"></div>
                        
                        {isLeader && (
                          <div className="absolute inset-0 bg-gradient-to-r from-gold/10 to-transparent pointer-events-none"></div>
                        )}

                        <div className="font-mono text-[13px] font-bold text-ink-2 tabular-nums">
                          {String(actualPos).padStart(2, "0")}
                        </div>

                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="font-serif text-[16px] font-medium text-ink tracking-tight">
                              {row.DriverName}
                            </span>
                            <span 
                              className="font-mono text-[9px] font-bold text-white px-1.5 py-0.5 tracking-[0.06em]"
                              style={{ backgroundColor: teamColor }}
                            >
                              {row.DriverName ? row.DriverName.substring(0,3).toUpperCase() : "UNK"}
                            </span>
                            {isLeader && <Crown size={12} className="text-gold" />}
                          </div>
                          <div className="text-[11px] text-ink-3 mt-0.5 font-sans">
                            {teamName}
                            {!isLeader && <span className="text-ink-2 font-mono text-[10px] font-medium ml-1">· -{standings[0].Points - points}</span>}
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="font-mono text-[20px] font-bold text-ink tabular-nums leading-none">
                            {points}
                          </div>
                          <div className="font-mono text-[8px] text-ink-3 tracking-[0.12em] uppercase mt-1">
                            pts
                          </div>
                        </div>
                        
                        {isLeader && (
                          <div className="absolute right-[90px] top-1/2 -translate-y-1/2 font-mono text-[8px] font-bold text-gold tracking-[0.1em] bg-gold/15 px-1.5 py-0.5 hidden sm:block">
                            P1
                          </div>
                        )}
                      </div>
                    ) : (
                      /* Constructor Row */
                      <div
                        key={index}
                        className="group p-5 border-b border-rule-light relative transition-all opacity-0 animate-[rowSlide_0.6s_cubic-bezier(.25,.9,.3,1)_both] hover:bg-paper-2"
                        style={{
                          "--team-color": teamColor,
                          animationDelay: `${index * 0.08}s`
                        }}
                      >
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--team-color)]"></div>
                        
                        <div className="grid grid-cols-[26px_1fr_auto] items-center gap-3 mb-2">
                          <div className="font-mono text-[12px] font-bold text-ink-2 tabular-nums">
                            {String(actualPos).padStart(2, "0")}
                          </div>
                          <div>
                            <div className="font-serif text-[15px] font-medium text-ink tracking-tight flex items-center gap-1.5">
                              {teamName}
                              {isLeader && <Crown size={12} className="text-gold" />}
                            </div>
                            <div className="text-[10px] text-ink-3 mt-0.5">
                              {row.Wins || 0} Wins
                            </div>
                          </div>
                          <div className="font-mono text-[18px] font-bold text-ink tabular-nums">
                            {points}
                          </div>
                        </div>

                        {/* Bar chart representing points relative to leader */}
                        <div className="h-1 bg-paper-3 mt-1.5 relative overflow-hidden">
                          <div 
                            className="h-full bg-[var(--team-color)] origin-left scale-x-0 animate-[barGrowSlow_1.4s_cubic-bezier(.3,.9,.3,1)_both]"
                            style={{ 
                              width: `${Math.max((points / standings[0].Points) * 100, 2)}%`,
                              animationDelay: `${(index * 0.05) + 0.5}s`
                            }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
