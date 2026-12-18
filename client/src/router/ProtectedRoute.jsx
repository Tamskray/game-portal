import React, { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { AuthContext } from "../context/auth-context";

const ProtectedRoute = ({ allowedRoles, redirectTo = "/" }) => {
  const { isLoggedIn, isAuthReady, role } = useContext(AuthContext);

  if (!isAuthReady) {
    return null;
  }

  if (!isLoggedIn) {
    return <Navigate to={redirectTo} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
