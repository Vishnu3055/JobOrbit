
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  // Wait until the authentication session is restored.
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />

          <p className="text-slate-500 dark:text-slate-400">
            Restoring your session...
          </p>
        </div>
      </div>
    );
  }

  // Redirect unauthenticated users to login.
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Restrict access according to the user's role.
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const destination =
      user.role === "recruiter"
        ? "/recruiter-dashboard"
        : "/dashboard";

    return <Navigate to={destination} replace />;
  }

  // Render the requested page when access is allowed.
  return children;
}

export default ProtectedRoute;
