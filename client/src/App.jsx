
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { Show, RedirectToSignIn } from "@clerk/react";

import Dashboard from "./pages/Dashboard";
import Interview from "./pages/Interview";
import Report from "./pages/Report";

import { SignIn, SignUp } from "@clerk/react";

// Protect routes using Clerk authentication
function ProtectedRoute({ children }) {
  return (
    <>
      <Show when="signed-in">{children}</Show>

      <Show when="signed-out">
        <RedirectToSignIn />
      </Show>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Dashboard */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Clerk Login */}
         <Route
  path="/sign-in/*"
  element={
    <div className="clerk-auth-page">
      <SignIn routing="path" path="/sign-in" />
    </div>
  }
/>

<Route
  path="/sign-up/*"
  element={
    <div className="clerk-auth-page">
      <SignUp routing="path" path="/sign-up" />
    </div>
  }
/>

        {/* Interview */}
        <Route
          path="/interview/:id"
          element={
            <ProtectedRoute>
              <Interview />
            </ProtectedRoute>
          }
        />

        {/* Report */}
        <Route
          path="/report/:id"
          element={
            <ProtectedRoute>
              <Report />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
