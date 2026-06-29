import React, { Suspense, useEffect } from "react";
import {
  Routes as RouterRoutes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import Loading from "../components/Loading";
import RemoteWrapper from "../components/RemoteWrapper";

const AuthLogin = React.lazy(() => import("../pages/authApp"));
const MesApp = React.lazy(() => import("../pages/mes"));

const PrivateRoute = ({ children }) => {
  const token = sessionStorage.getItem("access-token");

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default function Routes() {
  const location = useLocation();
useEffect(() => {
  window.history.pushState(null, "", window.location.href);

  const handlePopState = () => {
    const token = sessionStorage.getItem("access-token");

    if (!token) {
      window.location.replace("/");
    }
  };

  window.addEventListener("popstate", handlePopState);

  return () => {
    window.removeEventListener("popstate", handlePopState);
  };
}, []);
  return (
    <Suspense fallback={<Loading />}>
      <RouterRoutes>
        <Route
          path="/"
          element={
              <AuthLogin />
          }
        />

        <Route
          path="/mes/*"
          element={
            <RemoteWrapper>
            <PrivateRoute>
                <MesApp />
            </PrivateRoute>
            </RemoteWrapper>
          }
        />
      </RouterRoutes>
    </Suspense>
  );
}