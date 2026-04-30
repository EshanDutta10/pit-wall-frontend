import { useState, useEffect } from "react";
import { useStore } from "../store";
import api from "../api";
import { Activity, Mail } from "lucide-react";
import Footer from "../components/Footer";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentTime, setCurrentTime] = useState("");

  const { setUserData } = useStore();

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const D = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
      const M = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
      setCurrentTime(`${D[now.getDay()]} · ${String(now.getDate()).padStart(2, '0')} ${M[now.getMonth()]} · ${now.getFullYear()}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email) {
      setError("Email is required in the F1 telemetry system.");
      return;
    }
    
    setIsLoading(true);
    setError("");

    try {
      const response = await api.post("/users", {
        email: email,
        name: name || "Anonymous User",
      });
      const user = response.data;
      const favs = [];
      if (user.fav_driver_1) favs.push(user.fav_driver_1);
      if (user.fav_driver_2) favs.push(user.fav_driver_2);
      
      setUserData(favs, user.theme);
    } catch (err) {
      console.error("Login failed:", err);
      setError("Connection to telemetry network failed. Check your data.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col items-center justify-center p-6 sm:p-12 transition-colors duration-300 overflow-y-auto">
      {/* Speed lines effect */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[18%] left-0 h-px w-40 bg-gradient-to-r from-transparent via-racing to-transparent animate-[speedLineSlow_5.5s_ease-out_infinite] [animation-delay:1.8s]"></div>
        <div className="absolute top-[42%] left-0 h-px w-56 bg-gradient-to-r from-transparent via-racing to-transparent animate-[speedLineSlow_5.5s_ease-out_infinite] [animation-delay:3.2s]"></div>
        <div className="absolute top-[68%] left-0 h-px w-32 bg-gradient-to-r from-transparent via-racing to-transparent animate-[speedLineSlow_5.5s_ease-out_infinite] [animation-delay:2.4s]"></div>
      </div>
      
      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-16 md:gap-8 relative z-10 flex-1 flex items-center">
        
        {/* Left Side: Branding */}
        <div className="flex flex-col justify-center animate-[fadeUpSlow_1s_ease_both_0.2s]">
          <div className="flex items-center gap-4 mb-8">
            <svg width="40" height="24" viewBox="0 0 24 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="flex-shrink-0 animate-[flagWave_3s_ease-in-out_infinite] origin-left">
              <rect width="24" height="16" className="fill-ink"/>
              <path d="M0 0H4V4H0V0ZM8 0H12V4H8V0ZM16 0H20V4H16V0ZM4 4H8V8H4V4ZM12 4H16V8H12V4ZM20 4H24V8H20V4ZM0 8H4V12H0V8ZM8 8H12V12H8V8ZM16 8H20V12H16V8ZM4 12H8V16H4V12ZM12 12H16V16H12V12ZM20 12H24V16H20V12Z" className="fill-paper"/>
            </svg>
            <span className="font-mono text-[11px] font-semibold tracking-[0.24em] uppercase text-ink">Personal Edition · F1 2026</span>
          </div>

          <div className="relative mb-8 pb-6">
            <h1 className="font-serif font-extrabold leading-[0.95] tracking-tight text-ink">
              <span className="block text-6xl sm:text-[clamp(56px,9vw,96px)] overflow-hidden pb-1">
                <span className="inline-block animate-[maskRevealUp_1.1s_cubic-bezier(.2,.9,.25,1)_both_0.5s]">The</span>
              </span>
              <span className="block text-6xl sm:text-[clamp(56px,9vw,96px)] italic text-racing overflow-hidden -mt-2 pb-1">
                <span className="inline-block animate-[maskRevealUp_1.1s_cubic-bezier(.2,.9,.25,1)_both_0.8s]">Pit Wall.</span>
              </span>
            </h1>
            <div className="absolute left-0 bottom-0 h-1 w-full bg-racing scale-x-0 origin-left animate-[barGrowSlow_1.2s_cubic-bezier(.3,.9,.3,1)_both_1.5s]"></div>
          </div>

          <div className="font-mono text-[12px] tracking-[0.2em] uppercase text-ink-2 pt-5 border-t border-ink flex flex-col sm:flex-row justify-between sm:items-center gap-4 animate-[fadeUpSlow_1s_ease_both_2s]">
            <span className="inline-flex items-center gap-2.5 px-3.5 py-2 bg-racing text-white font-bold tracking-[0.2em]">
              <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
              Live Edition
            </span>
            <span className="text-[10px]">{currentTime}</span>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="flex flex-col justify-center animate-[fadeUpSlow_1.1s_ease_both_2.5s]">
          <div className="bg-carbon border-[2px] border-ink p-8 sm:p-10 relative">
            
            <div className="font-serif italic text-[15px] text-ink-2 mb-8">
              Authentication Required
            </div>

            <form onSubmit={handleLogin} className="w-full space-y-6">
              {error && (
                <div className="p-3 bg-racing/10 border border-racing/50 text-racing text-[11px] font-mono tracking-widest uppercase">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <label className="text-[9px] font-mono text-ink-3 uppercase tracking-[0.2em] block">
                  Engineer Designation
                </label>
                <input
                  type="text"
                  className="w-full bg-paper-2 border-b-2 border-ink-3 text-ink px-4 py-3 focus:outline-none focus:border-racing transition-colors font-mono text-sm"
                  placeholder="e.g. Eshan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[9px] font-mono text-ink-3 uppercase tracking-[0.2em] block">
                  Secure Frequency ID
                </label>
                <input
                  type="email"
                  className="w-full bg-paper-2 border-b-2 border-ink-3 text-ink px-4 py-3 focus:outline-none focus:border-racing transition-colors font-mono text-sm"
                  placeholder="operator@f1.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[9px] font-mono text-ink-3 uppercase tracking-[0.2em] block">
                  Access Code
                </label>
                <input
                  type="password"
                  className="w-full bg-paper-2 border-b-2 border-ink-3 text-ink px-4 py-3 focus:outline-none focus:border-racing transition-colors font-mono text-sm tracking-widest"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-carbon text-paper border-[2px] border-ink font-bold font-mono text-[11px] tracking-[0.22em] uppercase py-4 mt-6 hover:bg-racing hover:border-racing hover:text-white transition-all disabled:opacity-50"
              >
                {isLoading ? "ESTABLISHING UPLINK..." : "INITIATE LOGIN SEQUENCE"}
              </button>
            </form>
          </div>
        </div>

      </div>

      <Footer />
    </div>
  );
}

