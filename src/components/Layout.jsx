import { useState } from "react";
import Sidebar from "./Sidebar";
import Footer from "./Footer";
import { Menu, Activity } from "lucide-react";

export default function Layout({ children }) {
  // State to track if the mobile menu is open
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-paper text-ink overflow-hidden relative font-sans">
      {/* MOBILE HEADER (Only visible on small screens) */}
      <div className="md:hidden absolute top-0 left-0 right-0 h-16 bg-carbon border-b-2 border-racing flex items-center justify-between px-4 z-40 shadow-lg transition-colors">
        <div className="flex items-center gap-2 text-paper font-mono font-bold tracking-wider">
          <Activity size={20} className="text-racing" />
          PIT WALL
        </div>
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="text-ink-3 hover:text-paper p-2 bg-carbon-2 rounded border border-ink transition-colors"
        >
          <Menu size={24} />
        </button>
      </div>

      {/* THE SIDEBAR */}
      <Sidebar isOpen={isSidebarOpen} close={() => setIsSidebarOpen(false)} />

      {/* MOBILE OVERLAY (Darkens the background when menu is open) */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-ink/50 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 overflow-y-auto w-full min-w-0 z-0">
        <div className="min-h-full flex flex-col p-6 md:p-8 pt-20 md:pt-8">
          <div className="flex-1 w-full max-w-[1440px] mx-auto">
            {children}
          </div>
          <Footer className="mt-20" />
        </div>
      </main>
    </div>
  );
}

