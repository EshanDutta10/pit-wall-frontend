import { useState, useEffect } from "react";
import api from "../api";
import TrackedTargets from "../components/TrackedTargets";
import SessionInsights from "../components/SessionInsights";
import SessionClassification from "../components/SessionClassification";
import { useStore } from "../store";

export default function Dashboard() {
  const [schedule, setSchedule] = useState([]);
  const [selectedRace, setSelectedRace] = useState(null);
  const [sessionType, setSessionType] = useState("R");
  const [isLoading, setIsLoading] = useState(true);
  const { savedFavorites } = useStore();

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const response = await api.get("/schedule/2026");
        const races = response.data.schedule;
        setSchedule(races);
        if (races.length > 0) setSelectedRace(races[0]);
      } catch (error) {
        console.error("Error fetching schedule:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSchedule();
  }, []);

  return (
    <div className="w-full max-w-[1440px] mx-auto animate-[fadeUpSlow_1s_ease_both] h-full flex flex-col">
      {/* Top Header Section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-8 border-b-2 border-ink pb-6 gap-6 shrink-0">
        <div>
          <div className="font-mono text-[10px] font-semibold tracking-[0.24em] uppercase text-racing mb-4">
            § 02 · Live Telemetry
          </div>
          <h2 className="font-serif text-[32px] md:text-[40px] font-medium tracking-tight text-ink leading-none">
            {isLoading ? "Awaiting Data..." : <>{selectedRace?.EventName.replace(/Grand Prix/i, '').trim()} <em className="italic text-racing font-normal">GP</em></>}
          </h2>
          <p className="font-sans text-[13px] text-ink-3 mt-2 font-medium">
            {isLoading
              ? "Establishing connection to FIA database..."
              : `${selectedRace?.Location}, ${selectedRace?.Country}`}
          </p>

          <div className="flex bg-paper border border-ink p-0.5 w-fit mt-6">
            <button
              onClick={() => setSessionType("R")}
              className={`px-6 py-2 text-[10px] font-semibold font-mono tracking-[0.15em] uppercase transition-colors ${sessionType === "R" ? "bg-ink text-paper border-b-2 border-team-accent shadow-sm" : "text-ink hover:bg-carbon-2 hover:text-ink-2 border-b-2 border-transparent"}`}
            >
              Race
            </button>
            <button
              onClick={() => setSessionType("Q")}
              className={`px-6 py-2 text-[10px] font-semibold font-mono tracking-[0.15em] uppercase transition-colors border-l border-rule-light ${sessionType === "Q" ? "bg-ink text-paper border-b-2 border-team-accent shadow-sm" : "text-ink hover:bg-carbon-2 hover:text-ink-2 border-b-2 border-transparent"}`}
            >
              Quali
            </button>
            {selectedRace &&
              selectedRace.EventFormat !== "conventional" &&
              selectedRace.EventFormat !== "testing" && (
                <>
                  <button
                    onClick={() => setSessionType("S")}
                    className={`px-6 py-2 text-[10px] font-semibold font-mono tracking-[0.15em] uppercase transition-colors border-l border-rule-light ${sessionType === "S" ? "bg-team-accent text-paper border-b-2 border-team-accent shadow-sm" : "text-ink hover:text-team-accent hover:bg-paper-2 border-b-2 border-transparent"}`}
                  >
                    Sprint
                  </button>
                  <button
                    onClick={() => setSessionType("SQ")}
                    className={`px-6 py-2 text-[10px] font-semibold font-mono tracking-[0.15em] uppercase transition-colors border-l border-rule-light ${sessionType === "SQ" ? "bg-team-accent text-paper border-b-2 border-team-accent shadow-sm" : "text-ink hover:text-team-accent hover:bg-paper-2 border-b-2 border-transparent"}`}
                  >
                    SQ
                  </button>
                </>
              )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {!isLoading && (
            <div className="relative">
              <select
                className="appearance-none bg-paper text-ink pl-4 pr-10 py-2.5 border-[2px] border-ink font-mono text-[11px] uppercase tracking-widest font-semibold focus:outline-none focus:border-racing cursor-pointer"
                onChange={(e) => {
                  const race = schedule.find(
                    (r) => r.RoundNumber.toString() === e.target.value,
                  );
                  setSelectedRace(race);
                  setSessionType("R");
                }}
              >
                {schedule.map((race) => (
                  <option key={race.RoundNumber} value={race.RoundNumber}>
                    R{String(race.RoundNumber).padStart(2, '0')}: {race.Country}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-ink">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
              </div>
            </div>
          )}

          {savedFavorites.length > 0 && (
            <div className="hidden md:flex bg-carbon px-4 py-2 border-[2px] border-ink items-center gap-3">
              <span className="text-[9px] font-mono text-ink-3 tracking-[0.2em] uppercase font-semibold">
                Targets
              </span>
              <div className="flex gap-2">
                {savedFavorites.map((driver) => (
                  <span
                    key={driver}
                    className="text-[10px] font-bold font-mono text-paper bg-ink px-2 py-0.5 tracking-[0.1em] uppercase"
                  >
                    {driver}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="bg-paper px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.2em] uppercase border-[2px] border-ink flex items-center gap-2">
            <span className="text-ink-3">Status:</span>
            <span
              className={
                isLoading
                  ? "text-gold animate-pulse"
                  : "text-team-accent animate-pulse"
              }
            >
              {isLoading ? "● BOOTING" : "● LIVE"}
            </span>
          </div>
        </div>
      </div>

      {/* Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0 pb-6">
        <div className="lg:col-span-2 flex flex-col gap-4">
          
          {selectedRace && (
            <div className="bg-carbon border-[2px] border-ink p-4 flex flex-wrap gap-8 text-[10px] font-mono tracking-[0.15em] uppercase font-semibold text-ink shadow-sm">
              <div className="flex flex-col gap-1">
                <span className="text-ink-3">Circuit</span>
                <span>{selectedRace.Location}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-ink-3">Format</span>
                <span>{selectedRace.EventFormat === 'sprint' ? 'Sprint Weekend' : 'Conventional'}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-ink-3">Round</span>
                <span>{String(selectedRace.RoundNumber).padStart(2, '0')}</span>
              </div>
              <div className="flex flex-col gap-1 ml-auto text-right">
                <span className="text-team-accent flex items-center gap-2 justify-end"><span className="w-1.5 h-1.5 bg-team-accent rounded-full animate-pulse"></span> Data Feed Active</span>
                <span className="text-ink-3">FIA Telemetry DB</span>
              </div>
            </div>
          )}

          <div className="flex-1 min-h-[400px] border-[2px] border-ink bg-paper p-1 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-team-accent to-transparent opacity-20"></div>
            {selectedRace && (
              <SessionClassification
                year={2026}
                eventName={selectedRace.Country}
                sessionType={sessionType}
              />
            )}
          </div>
        </div>
        <div className="flex flex-col gap-6 min-h-[400px]">
          {selectedRace && (
            <>
              <TrackedTargets
                year={2026}
                eventName={selectedRace.Country}
                sessionType={sessionType}
              />
              <SessionInsights
                year={2026}
                eventName={selectedRace.Country}
                sessionType={sessionType}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
