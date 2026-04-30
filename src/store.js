import { create } from "zustand";

export const useStore = create((set) => ({
  // 1. Temporary Highlights (from clicking the Timing Tower)
  highlighted: [],
  toggleHighlight: (driverAbbr) =>
    set((state) => {
      if (state.highlighted.includes(driverAbbr)) {
        return {
          highlighted: state.highlighted.filter((abbr) => abbr !== driverAbbr),
        };
      }
      if (state.highlighted.length < 2) {
        return { highlighted: [...state.highlighted, driverAbbr] };
      }
      return { highlighted: [state.highlighted[1], driverAbbr] };
    }),

  // 2. Modal UI State
  isSettingsOpen: false,
  openSettings: () => set({ isSettingsOpen: true }),
  closeSettings: () => set({ isSettingsOpen: false }),

  // 3. NEW: Persistent Database Settings
  savedFavorites: [],
  theme: "dark_neon",
  colorMode: "dark", // "dark" or "light"
  isAuthenticated: false,

  toggleColorMode: () =>
    set((state) => {
      const newMode = state.colorMode === "dark" ? "light" : "dark";
      if (newMode === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      return { colorMode: newMode };
    }),

  // A function to inject the database data into our React app
  setUserData: (favs, userTheme) =>
    set({
      savedFavorites: favs,
      theme: userTheme,
      isAuthenticated: true,
    }),

  login: () => set({ isAuthenticated: true }),
  logout: () => set({ isAuthenticated: false, savedFavorites: [] }),
}));
