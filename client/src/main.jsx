
import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Navigate, Routes, Route, useLocation } from "react-router-dom";
import { LoaderCircle } from "lucide-react";

import App from "./App.jsx";
import { apiRequest, clearToken, getToken } from "./auth.js";
import Landing from "./pages/Landing.jsx";
import Login from "./pages/Login.jsx";

import "./index.css";

function ProtectedApp({ authenticated, onSignOut }) {
  const location = useLocation();

  if (!authenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <App onSignOut={onSignOut} />;
}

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
    setAuth({ status: "signing-out", user: null });
  }

  function finishSignOut(event) {
    if (event.target === event.currentTarget) {
      setAuth({ status: "unauthenticated", user: null });
    }
  }

  return (
    <BrowserRouter>
      {auth.status === "signing-out" ? (
        <div
          className="auth-loading auth-signing-out"
          aria-busy="true"
          onAnimationEnd={finishSignOut}
        >
          <LoaderCircle className="spin" size={18} />
          <span>Signing out...</span>
        </div>
      ) : auth.status === "checking" ? (
        <div className="auth-loading" aria-busy="true">
          <LoaderCircle className="spin" size={18} />
          <span>Checking your session...</span>
        </div>
      ) : (
        <Routes>
          <Route path="/" element={<Landing authenticated={auth.status === "authenticated"} />} />
          <Route
            path="/login"
            element={
              auth.status === "authenticated" ? (
                <Navigate to="/workflows" replace />
              ) : (
                <Login onAuthenticated={handleAuthenticated} />
              )
            }
          />
          {["/workflows", "/active-workflows", "/archived", "/support", "/settings"].map((path) => (
            <Route
              key={path}
              path={path}
              element={(
                <ProtectedApp
                  authenticated={auth.status === "authenticated"}
                  onSignOut={handleSignOut}
                />
              )}
            />
          ))}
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
