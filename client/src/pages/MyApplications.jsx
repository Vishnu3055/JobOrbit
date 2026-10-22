import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api";

const statusStyles = {
  Applied:
    "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30",
  "Under Review":
    "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  Shortlisted:
    "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  Rejected:
    "bg-red-50 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30",
  Withdrawn:
    "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600",
};

export default function MyApplications() {
  const { accessToken } = useAuth();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!accessToken) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const fetchApplications = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `${API_URL}/applications/my`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
            signal: controller.signal,
          }
        );

        setApplications(response.data.applications || []);
      } catch (err) {
        if (err.code !== "ERR_CANCELED") {
          setError(
            err.response?.data?.message ||
              "Unable to load your applications."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchApplications();

    return () => controller.abort();
  }, [accessToken]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 transition-colors dark:bg-slate-950 dark:text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/jobs"
          className="text-sm text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
        >
          ← Browse jobs
        </Link>

        <div className="mb-8 mt-6">
          <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
            CANDIDATE DASHBOARD
          </p>

          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            My Applications
          </h1>

          <p className="mt-3 text-slate-600 dark:text-slate-400">
            Track your applications and see their latest status.
          </p>
        </div>

        {loading ? (
          <p className="text-slate-600 dark:text-slate-400">
            Loading applications...
          </p>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 dark:border-red-800 dark:bg-red-950/30">
            <p className="text-red-700 dark:text-red-300">{error}</p>

            <button
              onClick={() => window.location.reload()}
              className="mt-3 rounded-lg bg-red-700 px-4 py-2 text-white transition hover:bg-red-600"
            >
              Try again
            </button>
          </div>
        ) : applications.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-xl font-semibold">
              No applications yet
            </h2>

            <p className="mt-2 text-slate-600 dark:text-slate-400">
              Apply for a job to start tracking your progress here.
            </p>

            <Link
              to="/jobs"
              className="mt-5 inline-block rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-500"
            >
              Explore jobs
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Total", applications.length],
                [
                  "Under Review",
                  applications.filter(
                    (app) => app.status === "Under Review"
                  ).length,
                ],
                [
                  "Shortlisted",
                  applications.filter(
                    (app) => app.status === "Shortlisted"
                  ).length,
                ],
                [
                  "Rejected",
                  applications.filter(
                    (app) => app.status === "Rejected"
                  ).length,
                ],
              ].map(([label, count]) => (
                <div
                  key={label}
                  className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {label}
                  </p>

                  <p className="mt-2 text-2xl font-bold">{count}</p>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              {applications.map((app) => (
                <article
                  key={app._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 transition-colors dark:border-slate-800 dark:bg-slate-900 sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div>
                      <h2 className="text-xl font-semibold">
                        {app.job?.title || "Job no longer available"}
                      </h2>

                      <p className="mt-1 text-slate-600 dark:text-slate-400">
                        {app.job?.company || "Company unavailable"}
                        {app.job?.location
                          ? ` · ${app.job.location}`
                          : ""}
                      </p>

                      <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
                        Applied on{" "}
                        {app.appliedAt
                          ? new Date(app.appliedAt).toLocaleDateString(
                              "en-IN"
                            )
                          : "Date unavailable"}
                      </p>
                    </div>

                    <div className="sm:text-right">
                      <span
                        className={`inline-block rounded-full border px-3 py-1 text-sm ${
                          statusStyles[app.status] ||
                          statusStyles.Applied
                        }`}
                      >
                        {app.status || "Applied"}
                      </span>

                      {app.job?._id && (
                        <div>
                          <Link
                            to={`/jobs/${app.job._id}`}
                            className="mt-3 inline-block text-sm text-indigo-600 hover:text-indigo-500 dark:text-indigo-300 dark:hover:text-indigo-200"
                          >
                            View job →
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>

                  {app.resume && (
                    <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        Resume submitted
                      </p>

                      <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">
                        {app.resume.fileName || "Resume"}
                      </p>

                      {app.resume.skills?.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {app.resume.skills.slice(0, 6).map((skill) => (
                            <span
                              key={skill}
                              className="rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-700 dark:border-slate-700 dark:text-slate-300"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
