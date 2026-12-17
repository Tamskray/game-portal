import { createContext } from "react";

export const AuthContext = createContext({
  isLoggedIn: false,
  isAuthReady: false,
  userId: null,
  token: null,
  role: null,
  login: () => {},
  logout: () => {},
});
