import { useState } from "react";
import Sidebar from "./Sidebar";
import { Menu, Activity } from "lucide-react";

export default function Layout({ children }) {
  // State to track if the mobile menu is open
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-black text-white overflow-hidden relative">
      {/* MOBILE HEADER (Only visible on small screens) */}
      <div className="md:hidden absolute top-0 left-0 right-0 h-16 bg-[#141414] border-b border-pitwall-card flex items-center justify-between px-4 z-40 shadow-lg">
        <div className="flex items-center gap-2 text-pitwall-neon font-mono font-bold tracking-wider">
          <Activity size={20} />
          PIT WALL
        </div>
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="text-gray-400 hover:text-white p-2 bg-pitwall-dark rounded border border-pitwall-card"
        >
          <Menu size={24} />
        </button>
      </div>

      {/* THE SIDEBAR */}
      <Sidebar isOpen={isSidebarOpen} close={() => setIsSidebarOpen(false)} />

      {/* MOBILE OVERLAY (Darkens the background when menu is open) */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* MAIN CONTENT AREA */}
      {/* Note: We add pt-20 on mobile so the content isn't hidden behind the new mobile header */}
      <main className="flex-1 overflow-y-auto p-4 pt-20 md:p-8 md:pt-8 w-full min-w-0 z-0">
        {children}
      </main>
    </div>
  );
}
