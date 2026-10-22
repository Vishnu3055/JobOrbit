import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  ArrowUpRight,
  Building2,
  Sparkles,
  RefreshCw,
  SlidersHorizontal,
  X,
  Clock3,
  Layers3,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-500/10";

function JobSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-4">
        <div className="h-12 w-12 rounded-xl bg-slate-100 dark:bg-slate-800" />
        <div className="h-6 w-20 rounded-full bg-slate-100 dark:bg-slate-800" />
      </div>
      <div className="mt-5 h-5 w-3/4 rounded bg-slate-100 dark:bg-slate-800" />
      <div className="mt-3 h-4 w-1/2 rounded bg-slate-100 dark:bg-slate-800" />
      <div className="mt-6 h-3 w-full rounded bg-slate-100 dark:bg-slate-800" />
      <div className="mt-2 h-3 w-5/6 rounded bg-slate-100 dark:bg-slate-800" />
      <div className="mt-6 h-8 w-full rounded bg-slate-100 dark:bg-slate-800" />
      <div className="mt-6 h-10 w-full rounded-xl bg-slate-100 dark:bg-slate-800" />
    </div>
  );
}

function JobCard({ job }) {
  const skills = Array.isArray(job.requiredSkills)
    ? job.requiredSkills
    : [];

  const companyInitial = (job.company || "C").trim().charAt(0).toUpperCase();

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-950/[0.05] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/50 dark:hover:shadow-black/20 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-violet-100 text-lg font-bold text-indigo-700 dark:border-indigo-500/20 dark:from-indigo-500/15 dark:to-violet-500/15 dark:text-indigo-300">
            {companyInitial}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
              {job.company || "Company"}
            </p>
            <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <MapPin size={13} />
              <span className="truncate">
                {job.location || "Location not specified"}
              </span>
            </p>
          </div>
        </div>

        <span className="shrink-0 rounded-full border border-indigo-100 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300">
          {job.workMode || "Flexible"}
        </span>
      </div>

      <div className="mt-6">
        <h2 className="text-lg font-bold tracking-tight text-slate-900 transition group-hover:text-indigo-700 dark:text-slate-100 dark:group-hover:text-indigo-300">
          {job.title || "Untitled position"}
        </h2>

        <div className="mt-3 flex flex-wrap gap-2">
          {job.experienceLevel && (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <Layers3 size={13} />
              {job.experienceLevel}
            </span>
          )}

          {job.employmentType && (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <Clock3 size={13} />
              {job.employmentType}
            </span>
          )}
        </div>
      </div>

      <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
        {job.description ||
          "Explore this opportunity to learn more about the role."}
      </p>

      {skills.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Key skills
          </p>

          <div className="flex flex-wrap gap-2">
            {skills.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {skill}
              </span>
            ))}

            {skills.length > 4 && (
              <span className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                +{skills.length - 4} more
              </span>
            )}
          </div>
        </div>
      )}

      <div className="mt-auto mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
        <div className="min-w-0">
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Opportunity
          </p>
          <p className="mt-1 truncate text-sm font-semibold text-slate-700 dark:text-slate-300">
            {job.employmentType || "Explore role"}
          </p>
        </div>

        <Link
          to={`/jobs/${job._id}`}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 dark:shadow-none dark:focus:ring-indigo-500/20"
        >
          View job
          <ArrowUpRight size={16} />
        </Link>
      </div>
    </article>
  );
}

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchJobs = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(`${API_URL}/jobs`, {
          params: {
            search: search.trim() || undefined,
            location: location.trim() || undefined,
          },
          signal: controller.signal,
        });

        setJobs(
          Array.isArray(response.data.jobs) ? response.data.jobs : []
        );
      } catch (err) {
        if (err.code !== "ERR_CANCELED") {
          setError(
            err.response?.data?.message ||
              "Unable to load jobs. Please try again."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchJobs();

    return () => controller.abort();
  }, [search, location, retryCount]);

  const clearFilters = () => {
    setSearch("");
    setLocation("");
  };

  const hasFilters = search.trim() !== "" || location.trim() !== "";

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
      <section className="border-b border-slate-200 bg-white transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8 lg:py-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300">
                <Sparkles size={14} />
                YOUR NEXT CHAPTER STARTS HERE
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl lg:text-5xl">
                Find work that
                <span className="block bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400">
                  moves you forward.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-6 text-slate-500 dark:text-slate-400 sm:text-base">
                Explore opportunities, discover roles that fit your skills,
                and take the next step in your career.
              </p>
            </div>

            <Link
              to="/recommended-jobs"
              className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50 dark:border-indigo-500/30 dark:bg-slate-800 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
            >
              <Sparkles size={17} />
              Recommended for you
              <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="mt-8 grid gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-lg shadow-slate-900/[0.03] transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/10 md:grid-cols-[1fr_0.75fr_auto] md:items-center md:p-4">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Job title, company or keyword"
                aria-label="Search job title or company"
                className={inputClass}
              />
            </div>

            <div className="relative">
              <MapPin
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City or remote"
                aria-label="Filter by location"
                className={inputClass}
              />
            </div>

            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-500/20"
            >
              <Search size={17} />
              Search jobs
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <SlidersHorizontal size={14} />
              Search by keyword and location
            </span>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold text-indigo-600 transition hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
              >
                <X size={13} />
                Clear filters
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
              Explore opportunities
            </p>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              {hasFilters ? "Search results" : "Latest opportunities"}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {loading
                ? "Finding relevant opportunities..."
                : error
                  ? "We couldn't retrieve the listings."
                  : `${jobs.length} ${
                      jobs.length === 1 ? "opportunity" : "opportunities"
                    } found`}
            </p>
          </div>

          <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 sm:flex">
            <BriefcaseBusiness size={15} className="text-indigo-500" />
            Career opportunities
          </div>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <JobSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm dark:border-red-900/50 dark:bg-slate-900">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-300">
              <RefreshCw size={22} />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
              Couldn't load opportunities
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
              {error}
            </p>
            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">
              {hasFilters ? <Search size={25} /> : <Building2 size={25} />}
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
              {hasFilters ? "No matching jobs found" : "No opportunities yet"}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
              {hasFilters
                ? "Try another keyword or location, or clear your filters to see all available jobs."
                : "There are no published job listings to show right now. Check back soon."}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}

        {!loading && !error && jobs.length > 0 && (
          <div className="mt-8 flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Showing {jobs.length} available{" "}
              {jobs.length === 1 ? "opportunity" : "opportunities"}
            </p>
            <Link
              to="/recommended-jobs"
              className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 transition hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              Explore resume-based recommendations
              <ArrowUpRight size={16} />
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
