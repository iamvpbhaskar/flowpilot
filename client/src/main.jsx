
import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";

import App from "./App.jsx";
import { apiRequest, clearToken, getToken } from "./auth.js";
import Login from "./pages/Login.jsx";

import "./index.css";

export function AppRouter() {
  const [auth, setAuth] = useState({ status: "checking", user: null });

  useEffect(() => {
    let cancelled = false;

    async function validateSession() {
      if (!getToken()) {
        if (!cancelled) setAuth({ status: "unauthenticated", user: null });
        return;
      }

      try {
        const data = await apiRequest("/api/auth/me");
        if (!cancelled) setAuth({ status: "authenticated", user: data.user });
      } catch {
        clearToken();
        if (!cancelled) setAuth({ status: "unauthenticated", user: null });
      }
    }

    function handleUnauthorized() {
      if (!cancelled) setAuth({ status: "unauthenticated", user: null });
    }

    window.addEventListener("flowpilot:unauthorized", handleUnauthorized);
    validateSession();

    return () => {
      cancelled = true;
      window.removeEventListener("flowpilot:unauthorized", handleUnauthorized);
    };
  }, []);

  function handleAuthenticated(user) {
    setAuth({ status: "authenticated", user });
  }

  function handleSignOut() {
    clearToken();
    setAuth({ status: "unauthenticated", user: null });
  }

  return (
    <BrowserRouter>
      {auth.status === "checking" ? (
        <div className="auth-loading">Checking your session...</div>
      ) : auth.status !== "authenticated" ? (
        <Routes>
          <Route path="/login" element={<Login onAuthenticated={handleAuthenticated} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      ) : (
        <Routes>
          <Route path="/" element={<App onSignOut={handleSignOut} />} />
          <Route path="/workflows" element={<App onSignOut={handleSignOut} />} />
          <Route path="/active-workflows" element={<App onSignOut={handleSignOut} />} />
          <Route path="/archived" element={<App onSignOut={handleSignOut} />} />
          <Route path="/support" element={<App onSignOut={handleSignOut} />} />
          <Route path="/settings" element={<App onSignOut={handleSignOut} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}
    </BrowserRouter>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppRouter />
  </React.StrictMode>
);
