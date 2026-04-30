import { useState, useEffect, useRef } from "react";
import api from "../api";
import { Clock, MapPin, Flag, Zap, Trophy, ChevronLeft, ChevronRight } from "lucide-react";

export default function Schedule() {
  const [schedule, setSchedule] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const scrollRef = useRef(null);

  const now = new Date();

  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = 480; // Scroll by roughly 3 cards
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };


  useEffect(() => {
    const fetchSchedule = async () => {
      setIsLoading(true);
      try {
        const response = await api.get("/schedule/2026");
        const actualRaces = response.data.schedule.filter(
          (race) => race.EventFormat !== "testing"
        );
        setSchedule(actualRaces);
        
        // Find and auto-select the next upcoming race
        let nextFound = false;
        for (const race of actualRaces) {
          if (new Date(race.EventDate) > now) {
            setSelectedEvent(race);
            nextFound = true;
            break;
          }
        }
        if (!nextFound && actualRaces.length > 0) {
           setSelectedEvent(actualRaces[actualRaces.length - 1]);
        }
      } catch (error) {
        console.error("Error fetching schedule:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSchedule();
  }, []);

  const formatToIST = (dateString) => {
    if (!dateString || dateString === "NaT") return "TBC";
    let safeDateString = dateString;
    if (!safeDateString.endsWith("Z")) {
      safeDateString += "Z";
    }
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

  const getEmoji = (country) => {
    const flags = {
      Bahrain: "🇧🇭", "Saudi Arabia": "🇸🇦", Australia: "🇦🇺", Japan: "🇯🇵",
      China: "🇨🇳", USA: "🇺🇸", "United States": "🇺🇸", Miami: "🇺🇸", "Emilia Romagna": "🇮🇹",
      Monaco: "🇲🇨", Canada: "🇨🇦", Spain: "🇪🇸", Austria: "🇦🇹", UK: "🇬🇧", "Great Britain": "🇬🇧",
      Hungary: "🇭🇺", Belgium: "🇧🇪", Netherlands: "🇳🇱", Italy: "🇮🇹",
      Azerbaijan: "🇦🇿", Singapore: "🇸🇬", Mexico: "🇲🇽", Brazil: "🇧🇷",
      "Las Vegas": "🇺🇸", Qatar: "🇶🇦", "Abu Dhabi": "🇦🇪", UAE: "🇦🇪"
    };
    return flags[country] || "🏁";
  };

  let nextFoundState = false;
  let completedCount = 0;

  return (
    <div className="w-full max-w-[1440px] mx-auto animate-[fadeUpSlow_1s_ease_both] h-full flex flex-col">
      
      <div className="flex items-baseline justify-between mb-5 shrink-0">
        <div className="font-serif text-[28px] font-medium tracking-tight text-ink">
          Season <em className="italic text-racing font-bold">Calendar</em>
        </div>
        <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-ink-3 font-medium">
          {schedule.length} Rounds · 2026
        </div>
      </div>

      <div className="relative overflow-hidden border-[2px] border-ink bg-paper-2 shrink-0 shadow-xl group/calendar">
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-black/5 z-20">
          {!isLoading && (
             <div 
               className="h-full bg-racing origin-left scale-x-0 animate-[barGrowSlow_1.6s_cubic-bezier(.3,.9,.3,1)_both_0.5s]" 
               style={{ width: `${(schedule.filter(r => new Date(r.EventDate) < now).length / schedule.length) * 100}%` }}
             ></div>
          )}
        </div>

        {/* Scroll Navigation Arrows */}
        <button 
          onClick={() => scroll('left')}
          className="absolute left-0 top-0 bottom-0 w-10 z-30 bg-gradient-to-r from-paper-2 to-transparent flex items-center justify-center text-ink-3 hover:text-racing transition-all opacity-0 group-hover/calendar:opacity-100"
        >
          <ChevronLeft size={24} />
        </button>
        <button 
          onClick={() => scroll('right')}
          className="absolute right-0 top-0 bottom-0 w-10 z-30 bg-gradient-to-l from-paper-2 to-transparent flex items-center justify-center text-ink-3 hover:text-racing transition-all opacity-0 group-hover/calendar:opacity-100"
        >
          <ChevronRight size={24} />
        </button>
        
        <div 
          ref={scrollRef}
          className="grid grid-flow-col auto-cols-[minmax(160px,1fr)] overflow-x-auto no-scrollbar overflow-y-hidden h-[190px] relative z-0 snap-x"
        >
          {isLoading ? (
             <div className="col-span-full h-full flex items-center justify-center font-mono text-ink-3 text-xs tracking-widest animate-pulse">
                DOWNLOADING_FIA_CALENDAR...
             </div>
          ) : (
            schedule.map((race) => {
              const raceDate = new Date(race.EventDate);
              const isCompleted = raceDate < now;
              let isNext = false;
              if (!isCompleted && !nextFoundState) {
                isNext = true;
                nextFoundState = true;
              }
              if (isCompleted) completedCount++;

              const isSelected = selectedEvent?.RoundNumber === race.RoundNumber;

              return (
                <div
                  key={race.RoundNumber}
                  onClick={() => setSelectedEvent(race)}
                  className={`
                    p-5 border-r border-rule-light relative transition-all duration-250 flex flex-col cursor-pointer snap-start
                    ${isSelected ? 'bg-ink text-paper' : isCompleted ? 'bg-paper-2 hover:bg-paper-3 text-ink' : isNext ? 'bg-carbon text-ink border-b-4 border-b-racing' : 'bg-paper hover:bg-paper-3 text-ink'}
                  `}
                >
                  <div className={`
                    font-mono text-[10px] tracking-[0.14em] mb-3 font-semibold flex items-center justify-between
                    ${isSelected ? 'text-paper/50' : isNext ? 'text-racing-hot' : 'text-ink-3'}
                  `}>
                    R{String(race.RoundNumber).padStart(2, '0')} {isNext && '· NEXT'}
                    {(isCompleted || isNext) && (
                      <span className={`w-2 h-2 rounded-full inline-block ${isNext ? 'bg-racing animate-pulse' : 'bg-gold'}`}></span>
                    )}
                  </div>
                  
                  <div className="text-2xl leading-none mb-2">{getEmoji(race.Country)}</div>
                  
                  <div className={`font-mono text-[9px] tracking-[0.14em] uppercase mb-1 font-medium ${isSelected ? 'text-paper/55' : isNext ? 'text-ink/60' : 'text-ink-3'}`}>
                    {race.Country}
                  </div>
                  
                  <div className={`font-serif text-[17px] font-medium tracking-tight leading-[1.1] mt-auto ${isSelected ? 'text-paper' : isCompleted ? 'text-ink-2' : 'text-ink'}`}>
                    {race.EventName.replace(/Grand Prix/i, '').trim()}
                  </div>
                  
                  <div className={`font-mono text-[11px] tracking-[0.04em] mt-3 font-medium ${isSelected ? 'text-paper/75' : isNext ? 'text-ink-2' : 'text-ink-2'}`}>
                    {new Date(race.EventDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* Details View (Replaces the old popup modal) */}
      <div className="flex-1 mt-6 border-[2px] border-ink bg-paper flex flex-col md:flex-row shadow-xl min-h-0 overflow-hidden">
        {selectedEvent ? (
          <>
            <div className="md:w-1/2 p-8 md:p-12 flex flex-col justify-between border-b md:border-b-0 md:border-r border-rule-light bg-carbon relative">
              <div className="absolute top-0 right-0 p-8 opacity-10 text-[120px] leading-none select-none grayscale">
                {getEmoji(selectedEvent.Country)}
              </div>
              
              <div className="relative z-10">
                <div className="text-racing font-mono text-[11px] font-semibold tracking-[0.24em] mb-4 uppercase flex items-center gap-2">
                  <Flag size={14} /> Round {String(selectedEvent.RoundNumber).padStart(2, "0")}
                </div>
                <h2 className="font-serif text-4xl md:text-5xl font-medium leading-tight text-ink mb-2">
                  {selectedEvent.EventName}
                </h2>
                <div className="flex items-center gap-2 text-ink-2 font-mono text-[11px] uppercase tracking-[0.1em] mt-6">
                  <MapPin size={14} /> {selectedEvent.Location}, {selectedEvent.Country}
                </div>
              </div>

              <div className="relative z-10 mt-12 grid grid-cols-2 gap-8">
                <div>
                  <div className="text-ink-3 font-mono text-[9px] uppercase tracking-[0.2em] mb-1">Format</div>
                  <div className="text-ink font-semibold font-mono text-sm capitalize flex items-center gap-2">
                    {selectedEvent.EventFormat === "sprint" ? <><Zap size={14} className="text-racing"/> Sprint Weekend</> : <><Trophy size={14} className="text-gold"/> Conventional</>}
                  </div>
                </div>
                <div>
                  <div className="text-ink-3 font-mono text-[9px] uppercase tracking-[0.2em] mb-1">Event Date</div>
                  <div className="text-ink font-semibold font-mono text-sm">
                    {new Date(selectedEvent.EventDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                  </div>
                </div>
              </div>
            </div>

            <div className="md:w-1/2 flex flex-col bg-paper">
              <div className="p-6 border-b border-rule-light bg-paper-2 flex justify-between items-center">
                <span className="font-mono text-[11px] font-semibold tracking-[0.15em] uppercase text-ink-2">Session Timings</span>
                <span className="font-mono text-[9px] font-semibold tracking-[0.15em] uppercase text-ink-3 bg-carbon-2 px-2 py-1 rounded-sm border border-rule-light">IST (UTC+5:30)</span>
              </div>
              <div className="flex-1 overflow-y-auto p-0">
                <table className="w-full text-left border-collapse">
                  <tbody>
                    {[1, 2, 3, 4, 5].map((num) => {
                      const sessionName = selectedEvent[`Session${num}`];
                      const sessionDateUtc = selectedEvent[`Session${num}DateUtc`] || selectedEvent[`Session${num}Date`];

                      if (!sessionName || sessionName === "None") return null;

                      return (
                        <tr key={num} className="border-b border-rule-light hover:bg-paper-2 transition-colors group">
                          <td className="py-5 pl-8 w-12">
                            <Clock size={16} className="text-ink-3 group-hover:text-racing transition-colors" />
                          </td>
                          <td className="py-5 pr-8">
                            <div className="text-ink font-serif font-medium text-[18px] tracking-tight">
                              {sessionName}
                            </div>
                            <div className="text-team-accent font-mono text-[12px] mt-1 font-semibold">
                              {formatToIST(sessionDateUtc)}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-12 text-ink-3">
             <MapPin size={48} className="mb-4 opacity-20" />
             <p className="font-mono text-[11px] uppercase tracking-[0.2em]">Select a round to view details</p>
          </div>
        )}
      </div>
    </div>
  );
}
