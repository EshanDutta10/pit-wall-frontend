import { Mail } from "lucide-react";

export default function Footer({ className = "" }) {
  return (
    <footer className={`w-full mt-auto pt-8 pb-4 border-t border-rule-light relative z-10 flex flex-col sm:flex-row justify-between items-center gap-6 animate-[fadeUpSlow_1s_ease_both] ${className}`}>
      <div className="font-mono text-[10px] tracking-[0.15em] text-ink-3 uppercase">
        Developed by <span className="text-ink font-bold">Eshan Dutta</span>
      </div>
      <a 
        href="mailto:eshandutta06@gmail.com"
        className="flex items-center gap-3 group transition-all"
      >
        <div className="w-8 h-8 rounded-full border border-rule-light flex items-center justify-center group-hover:border-racing group-hover:bg-racing transition-all">
          <Mail size={14} className="text-ink-3 group-hover:text-white transition-all" />
        </div>
        <span className="font-mono text-[10px] tracking-[0.1em] text-ink-3 group-hover:text-racing transition-all">
          eshandutta06@gmail.com
        </span>
      </a>
    </footer>
  );
}
