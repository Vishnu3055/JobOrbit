
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyEmail from "./pages/VerifyEmail";
import Jobs from "./pages/Jobs";
import JobDetails from "./pages/JobDetails";
import MyApplications from "./pages/MyApplications";
import RecommendedJobs from "./pages/RecommendedJobs";
import Resumes from "./pages/Resumes";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import CreateJob from "./pages/CreateJob";
import ManageJobs from "./pages/ManageJobs";
import RecruiterApplicants from "./pages/RecruiterApplicants";

function getInitialTheme() {
  try {
    return localStorage.getItem("jobportal-theme") === "dark"
      ? "dark"
      : "light";
  } catch {
    return "light";
  }
}

function App() {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle(
      "dark",
      theme === "dark"
    );

    document.documentElement.style.colorScheme = theme;

    try {
      localStorage.setItem("jobportal-theme", theme);
    } catch {
      // Theme still works for the current session.
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) =>
      currentTheme === "dark" ? "light" : "dark"
    );
  };

  return (
    <BrowserRouter>
      <div
        className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100"
        data-theme={theme}
      >
        <Routes>
          {/* Public routes */}
          <Route
            path="/"
            element={
              <h1 className="p-8 text-2xl font-bold">
                Home Page
              </h1>
            }
          />

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

          <Route
            path="/verify-email/:token"
            element={<VerifyEmail />}
          />

          {/* Candidate dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={["candidate"]}>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Recruiter dashboard */}
          <Route
            path="/recruiter-dashboard"
            element={
              <ProtectedRoute allowedRoles={["recruiter"]}>
                <RecruiterDashboard />
              </ProtectedRoute>
            }
          />
          <Route
  path="/recruiter/jobs"
  element={
    <ProtectedRoute allowedRoles={["recruiter"]}>
      <ManageJobs />
    </ProtectedRoute>
  }
/>

<Route
  path="/recruiter/applicants"
  element={
    <ProtectedRoute allowedRoles={["recruiter"]}>
      <RecruiterApplicants />
    </ProtectedRoute>
  }
/>

          <Route
  path="/recruiter/jobs/new"
  element={
    <ProtectedRoute allowedRoles={["recruiter"]}>
      <CreateJob />
    </ProtectedRoute>
  }
/>

          {/* Candidate-only routes */}
          <Route
            path="/jobs"
            element={
              <ProtectedRoute allowedRoles={["candidate"]}>
                <Jobs />
              </ProtectedRoute>
            }
          />

          <Route
            path="/jobs/:jobId"
            element={
              <ProtectedRoute allowedRoles={["candidate"]}>
                <JobDetails />
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-applications"
            element={
              <ProtectedRoute allowedRoles={["candidate"]}>
                <MyApplications />
              </ProtectedRoute>
            }
          />

          <Route
            path="/recommended-jobs"
            element={
              <ProtectedRoute allowedRoles={["candidate"]}>
                <RecommendedJobs />
              </ProtectedRoute>
            }
          />

          <Route
            path="/resumes"
            element={
              <ProtectedRoute allowedRoles={["candidate"]}>
                <Resumes />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
