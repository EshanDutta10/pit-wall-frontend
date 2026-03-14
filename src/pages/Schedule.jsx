import { useState, useEffect } from "react";
import api from "../api";
import {
  Calendar as CalendarIcon,
  MapPin,
  Flag,
  Zap,
  CheckCircle,
  X,
  Clock,
} from "lucide-react";

export default function Schedule() {
  const [schedule, setSchedule] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null); // Controls the popup modal

  useEffect(() => {
    const fetchSchedule = async () => {
      setIsLoading(true);
      try {
        const response = await api.get("/schedule/2026");
        // Filter out testing to only show championship rounds
        const actualRaces = response.data.schedule.filter(
          (race) => race.EventFormat !== "testing",
        );
        setSchedule(actualRaces);
      } catch (error) {
        console.error("Error fetching schedule:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSchedule();
  }, []);

  // Helper function to format UTC strings into beautiful IST dates
  const formatToIST = (dateString) => {
    if (!dateString || dateString === "NaT") return "TBC";

    // THE FIX: Force JavaScript to treat the string as UTC by appending 'Z'
    let safeDateString = dateString;
    if (!safeDateString.endsWith("Z")) {
      safeDateString += "Z";
    }

    // Create a date object (JavaScript will now correctly add the +5:30 for IST)
    const date = new Date(safeDateString);

    return date.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <div className="animate-in fade-in zoom-in-95 duration-500 h-full flex flex-col w-full flex-1 min-h-0 relative">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 gap-4 shrink-0">
        <div>
          <h2 className="text-4xl font-bold tracking-tight text-white mb-2 uppercase flex items-center gap-3">
            <CalendarIcon size={32} className="text-pitwall-neon" />
            2026 Season Calendar
          </h2>
          <p className="text-gray-400 font-mono tracking-widest text-sm">
            {schedule.length > 0
              ? `${schedule.length} ROUNDS CONFIRMED`
              : "AWAITING FIA CONFIRMATION"}
          </p>
        </div>
      </div>

      {/* Main Grid Container */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-pitwall-card pr-2 pb-4">
        {isLoading ? (
          <div className="h-64 flex items-center justify-center font-mono text-pitwall-neon animate-pulse border border-pitwall-card rounded-xl bg-pitwall-dark">
            DOWNLOADING_FIA_CALENDAR...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {schedule.map((race) => {
              const isSprint =
                race.EventFormat !== "conventional" &&
                race.EventFormat !== "testing";

              // Check if the race is completed (comparing the race date to right now)
              const raceDate = new Date(race.EventDate);
              const isCompleted = raceDate < new Date();

              return (
                <div
                  key={race.RoundNumber}
                  onClick={() => setSelectedEvent(race)} // OPENS THE MODAL
                  className="bg-pitwall-dark border border-pitwall-card rounded-xl overflow-hidden hover:border-pitwall-neon/50 hover:bg-[#1a1a1a] transition-all duration-300 group flex flex-col cursor-pointer shadow-lg hover:shadow-[0_0_15px_rgba(var(--color-pitwall-neon),0.2)]"
                >
                  {/* Card Header */}
                  <div className="bg-black/40 border-b border-pitwall-card p-3 flex justify-between items-center relative overflow-hidden">
                    <div className="flex items-center gap-2 z-10">
                      <span className="text-xs font-mono text-gray-500">
                        ROUND
                      </span>
                      <span className="font-mono font-bold text-pitwall-neon text-lg">
                        {String(race.RoundNumber).padStart(2, "0")}
                      </span>
                    </div>

                    <div className="flex gap-2 z-10">
                      {isCompleted && (
                        <div className="flex items-center gap-1 bg-gray-500/10 border border-gray-500/30 text-gray-400 px-2 py-0.5 rounded text-xs font-mono font-bold">
                          <CheckCircle size={12} /> COMPLETED
                        </div>
                      )}
                      {isSprint && (
                        <div className="flex items-center gap-1 bg-pitwall-neon/10 border border-pitwall-neon/30 text-pitwall-neon px-2 py-0.5 rounded text-xs font-mono font-bold animate-pulse">
                          <Zap size={12} /> SPRINT
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col justify-center">
                    <h3
                      className={`text-xl font-bold mb-3 transition-colors line-clamp-2 ${isCompleted ? "text-gray-400 group-hover:text-gray-200" : "text-white group-hover:text-pitwall-neon"}`}
                    >
                      {race.EventName}
                    </h3>

                    <div className="space-y-2 mt-auto">
                      <div className="flex items-start gap-2 text-gray-500">
                        <MapPin size={16} className="shrink-0 mt-0.5" />
                        <span className="text-sm font-sans leading-tight">
                          {race.Location}
                        </span>
                      </div>
                      <div className="flex items-start gap-2 text-gray-400">
                        <Flag size={16} className="shrink-0 mt-0.5" />
                        <span className="text-sm font-sans font-bold text-gray-300">
                          {race.Country}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Accent Line */}
                  <div
                    className={`h-1 w-full transition-colors duration-500 ${isCompleted ? "bg-gray-600 group-hover:bg-gray-400" : "bg-pitwall-card group-hover:bg-pitwall-neon"}`}
                  ></div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ----------------------------------------- */}
      {/* TIMING POPUP MODAL (Renders if selectedEvent isn't null) */}
      {/* ----------------------------------------- */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-pitwall-dark border border-pitwall-card rounded-xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="bg-[#1a1a1a] p-5 border-b border-pitwall-card flex justify-between items-start">
              <div>
                <div className="text-pitwall-neon font-mono text-xs font-bold tracking-widest mb-1">
                  ROUND {String(selectedEvent.RoundNumber).padStart(2, "0")}{" "}
                  TIMINGS
                </div>
                <h2 className="text-2xl font-bold text-white leading-tight">
                  {selectedEvent.EventName}
                </h2>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="text-gray-500 hover:text-white transition-colors bg-black/50 p-1.5 rounded-full"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body: The Sessions */}
            <div className="p-2 overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <tbody>
                  {/* FastF1 provides Session1 through Session5. We map them dynamically. */}
                  {[1, 2, 3, 4, 5].map((num) => {
                    const sessionName = selectedEvent[`Session${num}`];
                    // Using the UTC strings provided by FastF1 so JS converts them accurately
                    const sessionDateUtc =
                      selectedEvent[`Session${num}DateUtc`] ||
                      selectedEvent[`Session${num}Date`];

                    // Skip empty sessions
                    if (!sessionName || sessionName === "None") return null;

                    return (
                      <tr
                        key={num}
                        className="border-b border-pitwall-card/30 hover:bg-pitwall-card/20 transition-colors group"
                      >
                        <td className="py-4 pl-4 w-10">
                          <Clock
                            size={16}
                            className="text-gray-500 group-hover:text-pitwall-neon transition-colors"
                          />
                        </td>
                        <td className="py-4 pr-4">
                          <div className="text-white font-bold font-sans tracking-wide">
                            {sessionName}
                          </div>
                          <div className="text-pitwall-neon font-mono text-sm mt-0.5">
                            {formatToIST(sessionDateUtc)} (IST)
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Modal Footer */}
            <div className="bg-black/40 p-3 border-t border-pitwall-card text-center">
              <span className="text-xs font-mono text-gray-500">
                ALL TIMES AUTOMATICALLY CONVERTED TO INDIAN STANDARD TIME
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
