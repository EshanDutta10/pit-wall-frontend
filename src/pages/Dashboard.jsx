import { useState, useEffect } from "react";
import api from "../api";
import TimingTower from "../components/TimingTower";
import FastestLapsChart from "../components/FastestLapsChart";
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
    <div className="animate-in fade-in duration-500 h-full flex flex-col">
      {/* Top Header Section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4 shrink-0">
        <div>
          <h2 className="text-3xl font-bold">
            {isLoading ? "Loading Telemetry..." : selectedRace?.EventName}
          </h2>
          <p className="text-gray-400 mt-1 mb-4">
            {isLoading
              ? "Establishing connection..."
              : `${selectedRace?.Location}, ${selectedRace?.Country}`}
          </p>

          <div className="flex bg-pitwall-black rounded-lg border border-pitwall-card p-1 w-fit">
            <button
              onClick={() => setSessionType("R")}
              className={`px-4 py-1 rounded text-sm font-bold transition-colors ${sessionType === "R" ? "bg-pitwall-card text-white" : "text-gray-500 hover:text-gray-300"}`}
            >
              RACE
            </button>
            <button
              onClick={() => setSessionType("Q")}
              className={`px-4 py-1 rounded text-sm font-bold transition-colors ${sessionType === "Q" ? "bg-pitwall-card text-white" : "text-gray-500 hover:text-gray-300"}`}
            >
              QUALI
            </button>
            {selectedRace &&
              selectedRace.EventFormat !== "conventional" &&
              selectedRace.EventFormat !== "testing" && (
                <>
                  <button
                    onClick={() => setSessionType("S")}
                    className={`px-4 py-1 rounded text-sm font-bold transition-colors border-l border-pitwall-card ml-1 pl-5 ${sessionType === "S" ? "bg-pitwall-card text-pitwall-neon" : "text-gray-500 hover:text-pitwall-neon/50"}`}
                  >
                    SPRINT
                  </button>
                  <button
                    onClick={() => setSessionType("SQ")}
                    className={`px-4 py-1 rounded text-sm font-bold transition-colors ${sessionType === "SQ" ? "bg-pitwall-card text-pitwall-neon" : "text-gray-500 hover:text-pitwall-neon/50"}`}
                  >
                    SQ
                  </button>
                </>
              )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {!isLoading && (
            <select
              className="bg-pitwall-dark text-white px-4 py-2 rounded-lg border border-pitwall-card font-mono text-sm focus:outline-none focus:border-pitwall-neon"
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
                  R{race.RoundNumber}: {race.Country}
                </option>
              ))}
            </select>
          )}

          {savedFavorites.length > 0 && (
            <div className="hidden md:flex bg-[#1a1a1a] px-4 py-2 rounded-lg border border-pitwall-card items-center gap-3">
              <span className="text-xs font-mono text-gray-500 tracking-widest">
                TARGETS:
              </span>
              <div className="flex gap-2">
                {savedFavorites.map((driver) => (
                  <span
                    key={driver}
                    className="text-sm font-bold font-mono text-white bg-pitwall-card px-2 py-0.5 rounded border border-gray-600"
                  >
                    {driver}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="bg-pitwall-dark px-4 py-2 rounded-lg font-mono text-sm border border-pitwall-card flex items-center gap-2">
            <span className="text-gray-400">STATUS:</span>
            <span
              className={
                isLoading
                  ? "text-yellow-500 animate-pulse"
                  : "text-green-500 animate-pulse"
              }
            >
              {isLoading ? "● BOOTING" : "● LIVE"}
            </span>
          </div>
        </div>
      </div>

      {/* Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        <div className="lg:col-span-2 min-h-[400px]">
          {selectedRace && (
            <FastestLapsChart
              year={2026}
              eventName={selectedRace.Country}
              sessionType={sessionType}
            />
          )}
        </div>
        <div className="min-h-[400px]">
          {selectedRace && (
            <TimingTower
              year={2026}
              eventName={selectedRace.Country}
              sessionType={sessionType}
            />
          )}
        </div>
      </div>
    </div>
  );
}
