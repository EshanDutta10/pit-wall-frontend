import { Globe, FileText, Zap } from "lucide-react";

export default function Paddock() {
  return (
    <div className="w-full max-w-[1440px] mx-auto animate-[fadeUpSlow_1s_ease_both]">
      {/* Header */}
      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b-2 border-ink pb-6">
        <div>
          <div className="font-mono text-[10px] font-semibold tracking-[0.24em] uppercase text-racing mb-4">
            § 04 · Global Intelligence
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-ink leading-none">
            Paddock <em className="italic font-normal text-racing">Intel</em>
          </h1>
          <p className="font-sans text-sm text-ink-3 mt-3 max-w-md">
            Latest developments, regulations, and insights directly from the pit lane and team factories.
          </p>
        </div>

        <div className="flex bg-paper border-[2px] border-ink p-1">
          <div className="flex items-center gap-2 px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.2em] uppercase text-ink bg-carbon">
            <Globe size={14} className="text-racing" /> Live Feed
          </div>
        </div>
      </div>

      {/* Grid Layout for Intel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Main Story */}
        <div className="md:col-span-2 border-[2px] border-ink bg-paper shadow-xl group cursor-pointer relative overflow-hidden flex flex-col min-h-[400px]">
           <div className="absolute inset-0 bg-carbon-2 group-hover:bg-carbon transition-colors duration-500"></div>
           <div className="relative z-10 p-8 flex flex-col h-full justify-end">
              <div className="bg-racing text-white font-mono text-[9px] font-bold tracking-[0.2em] uppercase px-3 py-1 mb-4 w-fit">
                 Breaking Report
              </div>
              <h2 className="font-serif text-3xl md:text-5xl font-medium leading-tight text-ink mb-4 group-hover:text-racing transition-colors">
                 New Aerodynamic Regulations Finalized for 2026 Testing
              </h2>
              <p className="font-sans text-sm text-ink-2 mb-6 max-w-2xl">
                 The FIA has officially ratified the active aerodynamics framework, shifting focus from DRS to full-car aero balancing. Teams are already allocating wind tunnel time under the strict new cost cap provisions.
              </p>
              <div className="flex items-center gap-4 border-t border-rule-light pt-4 font-mono text-[10px] uppercase tracking-[0.15em] font-semibold text-ink-3">
                 <span><FileText size={12} className="inline mr-1"/> Official Statement</span>
                 <span>· 2 Hours Ago</span>
              </div>
           </div>
        </div>

        {/* Side Column - Secondary Stories */}
        <div className="flex flex-col gap-6">
          <div className="border-[2px] border-ink bg-paper p-6 shadow-xl group cursor-pointer hover:bg-carbon-2 transition-colors flex-1 flex flex-col justify-between">
             <div>
                <div className="text-team-accent font-mono text-[9px] font-bold tracking-[0.2em] uppercase mb-2">
                   Driver Market
                </div>
                <h3 className="font-serif text-xl font-medium text-ink leading-tight mb-3">
                   Key Contracts Expire Ahead of 2026 Shuffle
                </h3>
                <p className="font-sans text-xs text-ink-3 line-clamp-3">
                   With major engine manufacturer changes on the horizon, several top drivers are holding off on contract renewals, waiting to see which team nails the new power unit regulations.
                </p>
             </div>
             <div className="font-mono text-[9px] uppercase tracking-[0.15em] font-semibold text-ink-3 mt-4">
                4 Hours Ago
             </div>
          </div>

          <div className="border-[2px] border-ink bg-paper p-6 shadow-xl group cursor-pointer hover:bg-carbon-2 transition-colors flex-1 flex flex-col justify-between">
             <div>
                <div className="text-racing-hot font-mono text-[9px] font-bold tracking-[0.2em] uppercase mb-2 flex items-center gap-1">
                   <Zap size={10} /> Technical Directive
                </div>
                <h3 className="font-serif text-xl font-medium text-ink leading-tight mb-3">
                   MGU-K Output Increased by 300%
                </h3>
                <p className="font-sans text-xs text-ink-3 line-clamp-3">
                   Engineers express concerns over battery deployment strategies as the ICE and MGU-K shift to a 50/50 power distribution model.
                </p>
             </div>
             <div className="font-mono text-[9px] uppercase tracking-[0.15em] font-semibold text-ink-3 mt-4">
                Yesterday
             </div>
          </div>
        </div>

      </div>
    </div>
  );
}
