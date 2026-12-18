import React, { useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import { AuthContext } from "./context/auth-context";
import { useAuth } from "./hooks/auth-hook";
import { router } from "./router/router";

function App() {
  const { token, login, logout, userId, role, isAuthReady } = useAuth();

  useEffect(() => {
    localStorage.setItem("sessionData", JSON.stringify({ postPage: 0 }));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn: !!token,
        isAuthReady,
        token,
        role,
        userId,
        login,
        logout,
      }}
    >
      <RouterProvider router={router} />
    </AuthContext.Provider>
  );
}

export default App;
