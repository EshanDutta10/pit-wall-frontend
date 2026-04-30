import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import SettingsModal from "./components/SettingsModal";
import Dashboard from "./pages/Dashboard";
import Schedule from "./pages/Schedule";
import Championship from "./pages/Championship";
import Login from "./pages/Login";
import Paddock from "./pages/Paddock";
import { useStore } from "./store";
import api from "./api";

export default function App() {
  const { theme, isAuthenticated } = useStore();



  // 2. Global Theme Injection
  useEffect(() => {
    const themeColors = {
      "SF-26": "#E8002D",
      MCL40: "#FF8000",
      W17: "#27F4D2",
      RB22: "#3671C6",
      AMR26: "#229971",
      A526: "#0093CC",
      FW48: "#64C4FF",
      "VCARB-03": "#6692FF",
      "VF-26": "#B6BABD",
      "AUDI-26": "#F50537",
      "CADILLAC-V": "#FFFFFF",
    };
    document.documentElement.style.setProperty(
      "--team-accent",
      themeColors[theme] || "#E8002D",
    );
  }, [theme]);

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <Layout>
      {/* THE TRAFFIC COP: This swaps out the pages instantly without reloading */}
      <Routes>
        <Route path="/" element={<Championship />} /> 
        <Route path="/telemetry" element={<Dashboard />} /> 
        <Route path="/schedule" element={<Schedule />} />
        <Route path="/paddock" element={<Paddock />} />
      </Routes>

      {/* The modal sits on top of everything, no matter what page you are on */}
      <SettingsModal />
    </Layout>
  );
}
