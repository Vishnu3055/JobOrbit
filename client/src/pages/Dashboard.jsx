import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import {
  Sun,
  Moon,
  LayoutDashboard,
  BriefcaseBusiness,
  FileText,
  Sparkles,
  LogOut,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Target,
  Menu,
  X,
} from "lucide-react";

const navigation = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Browse Jobs", path: "/jobs", icon: BriefcaseBusiness },
  { label: "My Applications", path: "/my-applications", icon: FileText },
  { label: "Recommended Jobs", path: "/recommended-jobs", icon: Sparkles },
];

function getInitialTheme() {
  try {
    return localStorage.getItem("jobportal-theme") === "dark"
      ? "dark"
      : "light";
  } catch {
    return "light";
  }
}

function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
      className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500 dark:hover:bg-slate-700"
    >
      {isDark ? (
        <Sun size={17} className="text-amber-400" />
      ) : (
        <Moon size={17} className="text-indigo-600" />
      )}
      <span className="hidden sm:inline">
        {isDark ? "Light mode" : "Dark mode"}
      </span>
    </button>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [theme, setTheme] = useState(getInitialTheme);
  const [applications, setApplications] = useState([]);
  const [resumeId, setResumeId] = useState("");
  const [recommendationCount, setRecommendationCount] = useState(0);
  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;

    try {
      localStorage.setItem("jobportal-theme", theme);
    } catch {
      // Theme remains functional for this session.
    }
  }, [theme]);

  useEffect(() => {
    let cancelled = false;

    const loadStats = async () => {
      try {
        setLoadingStats(true);
        setStatsError("");

        const [applicationsResponse, resumesResponse] = await Promise.all([
          api.get("/applications/my"),
          api.get("/resumes"),
        ]);

        const applicationsList =
          applicationsResponse.data.applications || [];

        const resumeData = resumesResponse.data;
        const resumesList = Array.isArray(resumeData)
          ? resumeData
          : resumeData.resumes || resumeData.data || [];

        if (cancelled) return;

        setApplications(applicationsList);

        const selectedResume = resumesList[0];

        if (selectedResume?._id) {
          setResumeId(selectedResume._id);

          const recommendationResponse = await api.get(
            "/applications/recommendations",
            { params: { resumeId: selectedResume._id } }
          );

          if (!cancelled) {
            setRecommendationCount(
              recommendationResponse.data.count ??
                recommendationResponse.data.recommendations?.length ??
                0
            );
          }
        } else {
          setResumeId("");
          setRecommendationCount(0);
        }
      } catch (error) {
        if (!cancelled) {
          setStatsError(
            error.response?.data?.message ||
              "Unable to load dashboard statistics."
          );
        }
      } finally {
        if (!cancelled) setLoadingStats(false);
      }
    };

    loadStats();

    return () => {
      cancelled = true;
    };
  }, []);

  const shortlisted = applications.filter(
    (app) => app.status === "Shortlisted"
  ).length;

  const underReview = applications.filter(
    (app) => app.status === "Under Review"
  ).length;

  const stats = [
    {
      label: "Total Applications",
      value: applications.length,
      icon: FileText,
      iconStyle:
        "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300",
      description: "Applications submitted",
    },
    {
      label: "Shortlisted",
      value: shortlisted,
      icon: CheckCircle2,
      iconStyle:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
      description: "Moving forward",
    },
    {
      label: "Under Review",
      value: underReview,
      icon: Clock3,
      iconStyle:
        "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
      description: "Awaiting an update",
    },
    {
      label: "Recommended Jobs",
      value: recommendationCount,
      icon: Target,
      iconStyle:
        "bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300",
      description: "Matched to your resume",
    },
  ];

  const quickLinks = [
    {
      title: "Browse jobs",
      description:
        "Explore open positions and find your next opportunity.",
      path: "/jobs",
      icon: BriefcaseBusiness,
      iconStyle:
        "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300",
    },
    {
      title: "My applications",
      description:
        "Review your submitted applications and their status.",
      path: "/my-applications",
      icon: FileText,
      iconStyle:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
    },
    {
      title: "Recommended jobs",
      description:
        "Discover opportunities that match your resume skills.",
      path: "/recommended-jobs",
      icon: Sparkles,
      iconStyle:
        "bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300",
    },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch {
      setStatsError("Unable to log out. Please try again.");
    }
  };

  const sidebar = (
    <>
      <Link
        to="/dashboard"
        onClick={() => setMobileMenuOpen(false)}
        className="flex items-center gap-3 border-b border-white/10 px-6 py-7"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-xl font-bold shadow-lg shadow-indigo-950/40">
          J
        </div>
        <div>
          <p className="text-lg font-bold tracking-tight">JobPortal</p>
          <p className="text-xs text-slate-400">Career workspace</p>
        </div>
      </Link>

      <div className="px-4 pt-8">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
          Workspace
        </p>

        <nav className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = item.path === "/dashboard";

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  active
                    ? "bg-indigo-500/15 text-indigo-300 ring-1 ring-inset ring-indigo-400/20"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.label}
                {item.path === "/recommended-jobs" && (
                  <span className="ml-auto rounded-full bg-violet-500/20 px-2 py-0.5 text-xs text-violet-300">
                    AI
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-4">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-400 to-violet-500 font-bold">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <p className="truncate text-sm font-semibold">
            {user?.name || "Candidate"}
          </p>
          <p className="mt-1 text-xs capitalize text-slate-400">
            {user?.role || "User"}
          </p>

          <button
            onClick={handleLogout}
            className="mt-4 flex w-full items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-left text-sm text-slate-300 transition hover:border-red-400/30 hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
      <div className="flex min-h-screen">
        {/* Desktop sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col bg-slate-950 text-white md:flex">
          {sidebar}
        </aside>

        {/* Mobile sidebar */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <button
              type="button"
              aria-label="Close navigation menu"
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="relative flex h-full w-72 max-w-[85vw] flex-col bg-slate-950 text-white shadow-2xl">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="absolute right-4 top-5 z-10 rounded-lg p-2 text-slate-300 hover:bg-white/10"
              >
                <X size={20} />
              </button>
              {sidebar}
            </aside>
          </div>
        )}

        <main className="min-w-0 flex-1">
          {/* Top bar */}
          <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 py-4 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/90 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 md:hidden"
              >
                <Menu size={20} />
              </button>

              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                  Your workspace
                </p>
                <h1 className="mt-1 truncate text-lg font-bold tracking-tight sm:text-xl">
                  Candidate Dashboard
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <ThemeToggle
                theme={theme}
                onToggle={() =>
                  setTheme((current) =>
                    current === "dark" ? "light" : "dark"
                  )
                }
              />

              <div className="hidden text-right sm:block">
                <p className="max-w-36 truncate text-sm font-semibold">
                  {user?.name || "Welcome"}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Candidate account
                </p>
              </div>

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 font-bold text-white shadow-md shadow-indigo-200 dark:shadow-none">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>

              <button
                onClick={handleLogout}
                aria-label="Sign out"
                title="Sign out"
                className="hidden rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-red-900 dark:hover:bg-red-950/40 dark:hover:text-red-300 md:inline-flex"
              >
                <LogOut size={18} />
              </button>
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-8 p-4 sm:p-8">
            {/* Welcome banner */}
            <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-700 p-6 text-white shadow-xl shadow-indigo-200/60 dark:shadow-none sm:p-9">
              <div className="pointer-events-none absolute -right-10 -top-24 -z-10 h-64 w-64 rounded-full border-[35px] border-white/10" />
              <div className="pointer-events-none absolute -bottom-24 right-36 -z-10 h-48 w-48 rounded-full bg-violet-400/20 blur-3xl" />

              <div className="relative max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-indigo-50">
                  <span className="h-2 w-2 rounded-full bg-emerald-300" />
                  Your next opportunity starts here
                </span>

                <h2 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                  Welcome back, {user?.name?.split(" ")[0] || "there"}!
                </h2>

                <p className="mt-3 max-w-xl text-sm leading-7 text-indigo-100 sm:text-base">
                  Keep track of your applications, discover roles that match
                  your skills, and take the next step in your career.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to="/jobs"
                    className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-indigo-50"
                  >
                    Explore jobs <span aria-hidden="true">→</span>
                  </Link>

                  <Link
                    to="/recommended-jobs"
                    className="rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                  >
                    View recommendations
                  </Link>
                </div>
              </div>
            </section>

            {/* Stats */}
            <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold tracking-tight">
                    Your activity
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    An overview of your job search progress.
                  </p>
                </div>

                <Link
                  to="/my-applications"
                  className="text-sm font-semibold text-indigo-600 transition hover:text-violet-700 dark:text-indigo-400 dark:hover:text-violet-300"
                >
                  View all applications →
                </Link>
              </div>

              {statsError && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
                >
                  {statsError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <article
                      key={stat.label}
                      className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/40 dark:hover:shadow-black/20"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                          {stat.label}
                        </p>
                        <span
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.iconStyle}`}
                          aria-hidden="true"
                        >
                          <Icon size={21} />
                        </span>
                      </div>

                      <p className="mt-5 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {loadingStats ? (
                          <span className="inline-block h-9 w-12 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
                        ) : (
                          stat.value
                        )}
                      </p>

                      <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                        {stat.description}
                      </p>
                    </article>
                  );
                })}
              </div>

              {!loadingStats && !statsError && !resumeId && (
                <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-violet-100 bg-violet-50/70 p-5 dark:border-violet-500/20 dark:bg-violet-500/10 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                      Get personalized job matches
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      Add a resume to discover jobs based on your skills.
                    </p>
                  </div>
                  <Link
                    to="/recommended-jobs"
                    className="shrink-0 rounded-xl bg-indigo-600 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-indigo-700"
                  >
                    Explore recommendations
                  </Link>
                </div>
              )}
            </section>

            {/* Quick access */}
            <section>
              <div className="mb-5">
                <h2 className="text-xl font-bold tracking-tight">
                  Quick access
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Everything you need, one click away.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {quickLinks.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/40 dark:hover:shadow-black/20 dark:focus:ring-offset-slate-950"
                    >
                      <div className="flex items-start justify-between">
                        <span
                          className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.iconStyle}`}
                          aria-hidden="true"
                        >
                          <Icon size={23} />
                        </span>
                        <ArrowUpRight
                          size={19}
                          className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-indigo-600 dark:text-slate-600 dark:group-hover:text-indigo-400"
                        />
                      </div>

                      <h3 className="mt-5 text-base font-bold text-slate-900 transition group-hover:text-indigo-700 dark:text-slate-100 dark:group-hover:text-indigo-300">
                        {item.title}
                      </h3>

                      <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500 dark:text-slate-400">
                        {item.description}
                      </p>

                      <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                        Open section <ArrowRight size={15} />
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>

            <footer className="border-t border-slate-200 pt-5 text-center text-xs text-slate-400 dark:border-slate-800 dark:text-slate-500 sm:text-left">
              JobPortal · Your career journey, organized.
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
