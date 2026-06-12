import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import AppRoutes from "./routes/AppRoutes";
import { fetchUserSettings } from "./redux/slices/settingsSlice";
import { fetchCurrentUser } from "./redux/slices/authSlice";

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);
  
  // Read theme from Redux settings, fallback to localStorage, fallback to 'system'
  const theme = useSelector((state) => state.settings?.userSettings?.theme) || localStorage.getItem("theme") || "system";

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCurrentUser());
      dispatch(fetchUserSettings());
    }
  }, [isAuthenticated, dispatch]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");

    const applyTheme = (t) => {
      if (t === "system") {
        const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        root.classList.add(isDark ? "dark" : "light");
      } else {
        root.classList.add(t);
      }
    };

    applyTheme(theme);

    // Watch OS system preference if system mode is active
    if (theme === "system") {
      const media = window.matchMedia("(prefers-color-scheme: dark)");
      const listener = (e) => {
        root.classList.remove("light", "dark");
        root.classList.add(e.matches ? "dark" : "light");
      };
      media.addEventListener("change", listener);
      return () => media.removeEventListener("change", listener);
    }
  }, [theme]);

  return <AppRoutes />;
}

export default App;