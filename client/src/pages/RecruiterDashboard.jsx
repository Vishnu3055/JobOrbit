
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  Users,
  Plus,
  RefreshCw,
  LogOut,
  LayoutDashboard,
  CheckCircle2,
  Clock3,
  XCircle,
  ArrowUpRight,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function RecruiterDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/jobs/mine");
      const jobList = response.data.jobs || response.data.data || [];

      setJobs(Array.isArray(jobList) ? jobList : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your jobs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const publishedJobs = jobs.filter(
    (job) => job.status === "Published"
  ).length;

  const draftJobs = jobs.filter(
    (job) => job.status === "Draft"
  ).length;

  const closedJobs = jobs.filter(
    (job) => job.status === "Closed"
  ).length;

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const stats = [
    {
      label: "Total Jobs",
      value: jobs.length,
      icon: BriefcaseBusiness,
      style:
        "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300",
    },
    {
      label: "Published",
      value: publishedJobs,
      icon: CheckCircle2,
      style:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
    },
    {
      label: "Drafts",
      value: draftJobs,
      icon: Clock3,
      style:
        "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
    },
    {
      label: "Closed",
      value: closedJobs,
      icon: XCircle,
      style:
        "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <Link
            to="/recruiter-dashboard"
            className="flex items-center gap-3"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
              <BriefcaseBusiness size={23} />
            </span>

            <span>
              <span className="block text-lg font-bold">JobPortal</span>
              <span className="block text-xs text-slate-500 dark:text-slate-400">
                Recruiter workspace
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{user?.name}</p>
              <p className="text-xs capitalize text-slate-500 dark:text-slate-400">
                {user?.role}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-8">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-700 p-6 text-white shadow-xl sm:p-9">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />

          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium">
                <LayoutDashboard size={14} />
                Recruiter workspace
              </span>

              <h1 className="mt-5 text-3xl font-bold sm:text-4xl">
                Welcome, {user?.name?.split(" ")[0] || "Recruiter"}!
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-7 text-indigo-100 sm:text-base">
                Manage your job postings, monitor their status, and connect
                with candidates from one workspace.
              </p>
            </div>

            <Link
              to="/recruiter/jobs/new"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
            >
              <Plus size={18} />
              Post a job
            </Link>
          </div>
        </section>

        {error && (
          <section
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
          >
            <p>{error}</p>

            <button
              type="button"
              onClick={loadJobs}
              className="mt-2 inline-flex items-center gap-2 font-semibold underline"
            >
              <RefreshCw size={14} />
              Try again
            </button>
          </section>
        )}

        <section>
          <div className="mb-5">
            <h2 className="text-xl font-bold">Job overview</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              A quick summary of your job postings.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <article
                  key={stat.label}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      {stat.label}
                    </p>

                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.style}`}
                    >
                      <Icon size={21} />
                    </span>
                  </div>

                  <p className="mt-5 text-3xl font-bold">
                    {loading ? "—" : stat.value}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5 dark:border-slate-800 sm:p-6">
            <div>
              <h2 className="text-lg font-bold">Your job postings</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Review the jobs created by your account.
              </p>
            </div>

            <button
              type="button"
              onClick={loadJobs}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              <RefreshCw
                size={15}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Loading your jobs...
            </div>
          ) : jobs.length === 0 ? (
            <div className="p-10 text-center">
              <BriefcaseBusiness
                className="mx-auto text-slate-400"
                size={35}
              />

              <h3 className="mt-4 font-semibold">No jobs posted yet</h3>

              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Create your first posting to get started.
              </p>

              <Link
                to="/recruiter/jobs/new"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Plus size={17} />
                Create job
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Job title</th>
                    <th className="px-6 py-4 font-semibold">Location</th>
                    <th className="px-6 py-4 font-semibold">Type</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {jobs.map((job) => (
                    <tr
                      key={job._id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold">{job.title}</p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {job.company}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                        {job.location || "Not specified"}
                      </td>

                      <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                        {job.employmentType || "—"}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            job.status === "Published"
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                              : job.status === "Closed"
                                ? "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
                                : "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
                          }`}
                        >
                          {job.status || "Draft"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <Link
            to="/recruiter/jobs/new"
            className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-indigo-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/50"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
              <Plus size={23} />
            </span>

            <span className="flex-1">
              <span className="block font-bold">Create a job posting</span>
              <span className="mt-2 block text-sm leading-6 text-slate-500 dark:text-slate-400">
                Publish a new opportunity for candidates.
              </span>
            </span>

            <ArrowUpRight
              size={18}
              className="text-slate-400 transition group-hover:text-indigo-600"
            />
          </Link>

          <Link
            to="/recruiter/applicants"
            className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-indigo-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/50"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
              <Users size={23} />
            </span>

            <span className="flex-1">
              <span className="block font-bold">Manage jobs & applicants</span>
              <span className="mt-2 block text-sm leading-6 text-slate-500 dark:text-slate-400">
                Review candidates and manage their application progress.
              </span>
            </span>

            <ArrowUpRight
              size={18}
              className="text-slate-400 transition group-hover:text-indigo-600"
            />
          </Link>
        </section>

        <footer className="border-t border-slate-200 py-5 text-xs text-slate-400 dark:border-slate-800">
          JobPortal · Recruiter workspace
        </footer>
      </main>
    </div>
  );
}

export default RecruiterDashboard;
