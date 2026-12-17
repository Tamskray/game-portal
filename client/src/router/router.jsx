import React, { Suspense, lazy } from "react";
import { createBrowserRouter } from "react-router-dom";
import LoadingSpinner from "../components/UI/loadingSpinner/LoadingSpinner";
import ErrorPage from "../pages/ErrorPage";
import Layout from "../pages/Layout";
import ProtectedRoute from "./ProtectedRoute";

const HomePage = lazy(() => import("../pages/HomePage"));
const UITestPage = lazy(() => import("../pages/UITestPage"));
const LoginPage = lazy(() => import("../pages/LoginPage"));
const PostsPage = lazy(() => import("../pages/PostsPage"));
const PostPage = lazy(() => import("../pages/PostPage"));
const NewPostPage = lazy(() => import("../pages/NewPostPage"));
const UpdatePostPage = lazy(() => import("../pages/UpdatePostPage"));
const UserPostsPage = lazy(() => import("../pages/UserPostsPage"));
const UserProfilePage = lazy(() => import("../pages/UserProfilePage"));
const GamePage = lazy(() => import("../pages/GamePage"));
const NewGamePage = lazy(() => import("../pages/NewGamePage"));
const UpdateGamePage = lazy(() => import("../pages/UpdateGamePage"));
const UsersPage = lazy(() => import("../pages/UsersPage"));

const withSuspense = (element) => (
  <Suspense fallback={<LoadingSpinner asOverlay />}>{element}</Suspense>
);

export const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      // Public routes
      {
        path: "/",
        element: withSuspense(<HomePage />),
      },
      {
        path: "/login",
        element: withSuspense(<LoginPage />),
      },
      {
        path: "/news",
        element: withSuspense(<PostsPage rubric="news" />),
      },
      {
        path: "/articles",
        element: withSuspense(<PostsPage rubric="articles" />),
      },
      {
        path: "/reviews",
        element: withSuspense(<PostsPage rubric="reviews" />),
      },
      {
        path: "/posts/:postId",
        element: withSuspense(<PostPage />),
      },
      {
        path: "/game/:gameId",
        element: withSuspense(<GamePage />),
      },
      {
        path: "/:userId/posts",
        element: withSuspense(<UserPostsPage />),
      },

      // Protected routes (authenticated users)
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: "/uitest",
            element: withSuspense(<UITestPage />),
          },
          {
            path: "/profile/:uid",
            element: withSuspense(<UserProfilePage />),
          },
        ],
      },

      // Protected routes (ADMIN / OWNER)
      {
        element: <ProtectedRoute allowedRoles={["ADMIN", "OWNER"]} />,
        children: [
          {
            path: "/new-post",
            element: withSuspense(<NewPostPage />),
          },
          {
            path: "/add-game",
            element: withSuspense(<NewGamePage />),
          },
          {
            path: "/update-posts/:postId",
            element: withSuspense(<UpdatePostPage />),
          },
          {
            path: "/update-game/:gameId",
            element: withSuspense(<UpdateGamePage />),
          },
        ],
      },

      // Protected routes (OWNER only)
      {
        element: <ProtectedRoute allowedRoles={["OWNER"]} />,
        children: [
          {
            path: "/users",
            element: withSuspense(<UsersPage />),
          },
        ],
      },
    ],
  },
]);
