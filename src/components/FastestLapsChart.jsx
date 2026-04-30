import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import api from "../api";
import { useStore } from "../store";

// Official F1 Team Colors mapping (Updated for 2026 Grid)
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

export default function FastestLapsChart({ year, eventName, sessionType }) {
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { highlighted } = useStore();

  useEffect(() => {
    if (!eventName) return;

    const CACHE_KEY = `f1_fastest_laps_${year}_${eventName}_${sessionType}`;
    const cachedData = localStorage.getItem(CACHE_KEY);
    
    if (cachedData) {
      try {
        setChartData(JSON.parse(cachedData));
      } catch (e) {
        console.error("Cache parsing error", e);
      }
    }

    const fetchFastestLaps = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await api.get(
          `/fastest-laps/${year}/${eventName}/${sessionType}`,
        );

        // FIX 1: Removed .reverse() so the fastest lap (smallest time) stays at the top!
        setChartData(response.data.data);
        localStorage.setItem(CACHE_KEY, JSON.stringify(response.data.data));
      } catch (err) {
        setError("TELEMETRY UNAVAILABLE: No valid lap times recorded yet.");
        if (!cachedData) setChartData([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFastestLaps();
  }, [year, eventName, sessionType]);

  const formatLapTime = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = (totalSeconds % 60).toFixed(3);
    return `${minutes}:${seconds.padStart(6, "0")}`;
  };

  return (
    <div className="h-full flex flex-col bg-pitwall-dark rounded-xl border border-pitwall-card overflow-hidden">
      <div className="bg-[#1a1a1a] p-4 border-b border-pitwall-card flex justify-between items-center">
        <div className="flex items-center gap-2">
          <h3 className="font-bold tracking-widest text-sm text-gray-300">
            ABSOLUTE FASTEST LAPS
          </h3>
          {isLoading && (
            <span className="text-[10px] font-mono text-pitwall-neon animate-pulse border border-pitwall-neon/30 px-1 rounded">
              SYNCING
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 p-4">
        {isLoading && chartData.length === 0 ? (
          <div className="h-full flex items-center justify-center font-mono text-gray-500 animate-pulse">
            CALCULATING_DELTAS...
          </div>
        ) : error && chartData.length === 0 ? (
          <div className="h-full flex items-center justify-center font-mono text-red-500/70 text-sm">
            {error}
          </div>
        ) : chartData.length === 0 ? (
          <div className="h-full flex items-center justify-center font-mono text-gray-500 text-sm">
            WAITING FOR CARS TO HIT THE TRACK
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#333"
                horizontal={false}
              />

              <XAxis
                type="number"
                domain={["dataMin - 1", "dataMax + 0.5"]}
                tickFormatter={(val) => val.toFixed(1)}
                stroke="#666"
              />

              <YAxis
                dataKey="Driver"
                type="category"
                stroke="#ccc"
                width={50}
                tick={{ fill: "#fff", fontSize: 12, fontFamily: "monospace" }}
                interval={
                  0
                } /* FIX 2: Forces every single driver name to render */
              />

              <Tooltip
                cursor={{ fill: "#333", opacity: 0.4 }}
                contentStyle={{
                  backgroundColor: "#171717",
                  borderColor: "#262626",
                  color: "#fff",
                }}
                itemStyle={{
                  color: "#fff",
                  fontFamily: "monospace",
                  fontSize: "14px",
                }} /* FIX 3: Forces the hover text to be white */
                formatter={(value, name, props) => [
                  formatLapTime(value),
                  props.payload.Team,
                ]}
                labelStyle={{ color: "#E00400", fontWeight: "bold" }}
              />

              <Bar
                dataKey="LapTime_Sec"
                radius={[0, 4, 4, 0]}
                animationDuration={1000}
              >
                {chartData.map((entry, index) => {
                  // Determine if this bar belongs to a favorite driver
                  const isFav = highlighted.includes(entry.Driver);
                  
                  // If there are favorites selected, and this ISN'T one of them, dim it
                  const barOpacity = (highlighted.length > 0 && !isFav) ? 0.3 : 1;

                  return (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={TEAM_COLORS[entry.Team] || "#E00400"} 
                      opacity={barOpacity}
                      className="transition-opacity duration-300"
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
