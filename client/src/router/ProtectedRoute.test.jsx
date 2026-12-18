// @vitest-environment jsdom
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthContext } from "../context/auth-context";
import ProtectedRoute from "./ProtectedRoute";

describe("ProtectedRoute", () => {
  afterEach(() => {
    cleanup();
  });

  const renderWithAuth = (authValue, allowedRoles) => {
    return render(
      <AuthContext.Provider value={authValue}>
        <MemoryRouter initialEntries={["/users"]}>
          <Routes>
            <Route path="/" element={<div>Home Page</div>} />
            <Route element={<ProtectedRoute allowedRoles={allowedRoles} />}>
              <Route path="/users" element={<div>Users Admin Page</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );
  };

  it("redirects unauthenticated user to home page", () => {
    renderWithAuth(
      { isLoggedIn: false, isAuthReady: true, role: null },
      ["OWNER"]
    );
    expect(screen.getByText("Home Page")).toBeTruthy();
  });

  it("redirects authenticated user without required role", () => {
    renderWithAuth(
      { isLoggedIn: true, isAuthReady: true, role: "USER" },
      ["OWNER"]
    );
    expect(screen.getByText("Home Page")).toBeTruthy();
  });

  it("renders protected route when user has required role", () => {
    renderWithAuth(
      { isLoggedIn: true, isAuthReady: true, role: "OWNER" },
      ["OWNER"]
    );
    expect(screen.getByText("Users Admin Page")).toBeTruthy();
  });
});
