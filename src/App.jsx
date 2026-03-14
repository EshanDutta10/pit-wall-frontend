import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import SettingsModal from "./components/SettingsModal";
import Dashboard from "./pages/Dashboard";
import Schedule from "./pages/Schedule";
import Championship from "./pages/Championship";
import { useStore } from "./store";
import api from "./api";

export default function App() {
  const { theme, setUserData } = useStore();

  // 1. Fetch User Profile on Load (Happens once for the whole app!)
  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        const response = await api.post("/users", {
          email: "eshandutta06@gmail.com",
          name: "Eshan",
        });
        const user = response.data;
        const favs = [];
        if (user.fav_driver_1) favs.push(user.fav_driver_1);
        if (user.fav_driver_2) favs.push(user.fav_driver_2);
        setUserData(favs, user.theme);
      } catch (error) {
        console.error("Failed to load user profile:", error);
      }
    };
    loadUserProfile();
  }, [setUserData]);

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
      "--color-pitwall-neon",
      themeColors[theme] || "#E8002D",
    );
  }, [theme]);

  return (
    <Layout>
      {/* THE TRAFFIC COP: This swaps out the pages instantly without reloading */}
      <Routes>
        <Route path="/" element={<Championship />} />{" "}
        {/* <-- Now the Homepage! */}
        <Route path="/telemetry" element={<Dashboard />} />{" "}
        {/* <-- Moved to /telemetry */}
        <Route path="/schedule" element={<Schedule />} />
      </Routes>

      {/* The modal sits on top of everything, no matter what page you are on */}
      <SettingsModal />
    </Layout>
  );
}
