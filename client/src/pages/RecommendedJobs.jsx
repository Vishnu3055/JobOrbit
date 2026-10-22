import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  ArrowUpRight,
  Sparkles,
  FileText,
  CheckCircle2,
  AlertCircle,
  Clock3,
  Target,
  RefreshCw,
  GraduationCap,
  Building2,
} from "lucide-react";

const getResumeList = (response) => {
  const data = response.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data.resumes)) return data.resumes;
  if (Array.isArray(data.data)) return data.data;

  return [];
};

const formatSalary = (salary) => {
  if (!salary) return "Salary not disclosed";

  const min = salary.min;
  const max = salary.max;
  const currency =
    salary.currency === "INR"
      ? "₹"
      : `${salary.currency || ""} `;

  if (min != null && max != null) {
    return `${currency}${Number(min).toLocaleString("en-IN")} – ${currency}${Number(max).toLocaleString("en-IN")}`;
  }

  if (min != null) {
    return `${currency}${Number(min).toLocaleString("en-IN")}+`;
  }

  if (max != null) {
    return `Up to ${currency}${Number(max).toLocaleString("en-IN")}`;
  }

  return "Salary not disclosed";
};

function MatchRing({ percentage, size = "large" }) {
  const score = Math.min(
    100,
    Math.max(0, Number(percentage) || 0)
  );

  const radius = size === "small" ? 32 : 42;
  const dimension = size === "small" ? 88 : 112;
  const stroke = size === "small" ? 7 : 8;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - score / 100);

  const label =
    score >= 80
      ? "Excellent match"
      : score >= 60
        ? "Good match"
        : score >= 40
          ? "Partial match"
          : "Low match";

  return (
    <div className="flex flex-col items-center">
      <div
        className="relative shrink-0"
        style={{ width: dimension, height: dimension }}
      >
        <svg
          viewBox="0 0 100 100"
          className="h-full w-full -rotate-90"
          role="img"
          aria-label={`Resume match: ${score}%`}
        >
          <defs>
            <linearGradient
              id={`ring-${size}`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </defs>

          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            className="text-slate-200 dark:text-slate-700"
          />

          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={`url(#ring-${size})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={`font-bold tracking-tight text-slate-900 dark:text-slate-100 ${
              size === "small" ? "text-xl" : "text-3xl"
            }`}
          >
            {score}%
          </span>
          <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Match
          </span>
        </div>
      </div>

      {size === "large" && (
        <span className="mt-3 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300">
          {label}
        </span>
      )}
    </div>
  );
}

function SkillPill({ skill, type }) {
  const matched = type === "matched";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
        matched
          ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
          : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300"
      }`}
    >
      {matched ? (
        <CheckCircle2 size={13} />
      ) : (
        <Target size={13} />
      )}
      {skill}
    </span>
  );
}

function JobSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex justify-between gap-4">
        <div className="flex-1">
          <div className="h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-3 h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-4 h-6 w-32 rounded-full bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="h-24 w-24 rounded-full bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="mt-6 h-3 w-full rounded bg-slate-200 dark:bg-slate-800" />
      <div className="mt-5 h-8 w-full rounded bg-slate-200 dark:bg-slate-800" />
      <div className="mt-6 h-10 w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}

export default function RecommendedJobs() {
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState("");
  const [recommendations, setRecommendations] = useState([]);
  const [loadingResumes, setLoadingResumes] = useState(true);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadResumes = async () => {
      try {
        setError("");

        const response = await api.get("/resumes");
        const list = getResumeList(response);

        if (cancelled) return;

        setResumes(list);
        setResumeId((current) =>
          list.some((resume) => String(resume._id) === current)
            ? current
            : list[0]?._id
              ? String(list[0]._id)
              : ""
        );
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Could not load your resumes. Please try again."
          );
        }
      } finally {
        if (!cancelled) setLoadingResumes(false);
      }
    };

    loadResumes();

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  useEffect(() => {
    if (!resumeId) {
      setRecommendations([]);
      setLoadingJobs(false);
      return;
    }

    let cancelled = false;

    const loadRecommendations = async () => {
      try {
        setLoadingJobs(true);
        setError("");
        setRecommendations([]);

        const response = await api.get(
          "/applications/recommendations",
          { params: { resumeId } }
        );

        if (!cancelled) {
          setRecommendations(
            Array.isArray(response.data.recommendations)
              ? response.data.recommendations
              : []
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Could not load recommendations. Please try again."
          );
        }
      } finally {
        if (!cancelled) setLoadingJobs(false);
      }
    };

    loadRecommendations();

    return () => {
      cancelled = true;
    };
  }, [resumeId, retryCount]);

  if (loadingResumes) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-10 transition-colors dark:bg-slate-950 sm:px-8">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="h-5 w-40 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-4 h-10 w-72 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-8 h-28 rounded-2xl bg-white dark:bg-slate-900" />
          <div className="mt-6 h-64 rounded-2xl bg-white dark:bg-slate-900" />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8 lg:py-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300">
                <Sparkles size={14} />
                PERSONALIZED FOR YOUR PROFILE
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl lg:text-5xl">
                Jobs that match
                <span className="block bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                  your potential.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-400 sm:text-base">
                Discover opportunities ranked against your resume.
                Compare skill matches, identify gaps, and choose your
                next career move.
              </p>
            </div>

            <Link
              to="/jobs"
              className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-800 dark:hover:bg-indigo-950/50 dark:hover:text-indigo-300"
            >
              <Search size={17} />
              Explore all jobs
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
                <FileText size={21} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900 dark:text-slate-100">
                  Your selected resume
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  Recommendations are calculated using the resume you select.
                </p>
              </div>
            </div>

            {resumes.length > 0 ? (
              <div className="mt-5">
                <label
                  htmlFor="resume"
                  className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Choose a resume
                </label>

                <select
                  id="resume"
                  value={resumeId}
                  onChange={(event) => setResumeId(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-indigo-500 dark:focus:ring-indigo-950 sm:max-w-xl"
                >
                  {resumes.map((resume) => (
                    <option key={resume._id} value={String(resume._id)}>
                      {resume.title ||
                        resume.originalName ||
                        resume.filename ||
                        resume.fileName ||
                        `Resume ${String(resume._id).slice(-6)}`}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/60">
                <p className="text-sm leading-6 text-slate-600 dark:text-slate-400">
                  Upload a resume before viewing personalized job recommendations.
                </p>
                <Link
                  to="/resumes"
                  className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  <FileText size={16} />
                  Upload a resume
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-600 to-violet-700 p-5 text-white shadow-lg shadow-indigo-950/10 dark:border-indigo-800 sm:p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
              <Target size={22} />
            </div>
            <p className="mt-5 text-sm font-medium text-indigo-100">
              Your job discovery
            </p>
            <p className="mt-1 text-3xl font-bold">
              {loadingJobs ? "…" : recommendations.length}
            </p>
            <p className="mt-1 text-sm text-indigo-100">
              Recommended opportunities
            </p>
            <div className="mt-5 border-t border-white/20 pt-4 text-xs leading-5 text-indigo-100">
              Review each match to understand which skills align with the role.
            </div>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/40 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                size={20}
                className="mt-0.5 shrink-0 text-red-600 dark:text-red-400"
              />
              <p className="text-sm leading-6 text-red-700 dark:text-red-300">
                {error}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300 dark:hover:bg-red-900/50"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        )}

        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
              Smart recommendations
            </p>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
              Best matches for you
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Explore compatibility scores and skill requirements.
            </p>
          </div>

          {!loadingJobs && !error && (
            <span className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300">
              {recommendations.length}{" "}
              {recommendations.length === 1 ? "job" : "jobs"} found
            </span>
          )}
        </div>

        {loadingJobs ? (
          <div className="grid gap-5 xl:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <JobSkeleton key={index} />
            ))}
          </div>
        ) : !error && resumes.length > 0 && recommendations.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
              <Search size={25} />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-slate-100">
              No matching jobs yet
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-400">
              Try another resume or explore all available jobs. New opportunities
              may also become available later.
            </p>
            <Link
              to="/jobs"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Browse all jobs
              <ArrowUpRight size={16} />
            </Link>
          </div>
        ) : (
          !error && (
            <div className="grid items-stretch gap-5 xl:grid-cols-2">
              {recommendations.map((item, index) => {
                const job = item.job;

                if (!job?._id) return null;

                const percentage = Math.min(
                  100,
                  Math.max(0, Number(item.matchPercentage) || 0)
                );

                const matchedSkills = Array.isArray(item.matchedSkills)
                  ? item.matchedSkills
                  : [];

                const missingSkills = Array.isArray(item.missingSkills)
                  ? item.missingSkills
                  : [];

                const requiredSkills = Array.isArray(job.requiredSkills)
                  ? job.requiredSkills
                  : [];

                const matchedCount =
                  item.totalMatchedSkills ?? matchedSkills.length;

                const requiredCount =
                  item.totalRequiredSkills ?? requiredSkills.length;

                return (
                  <article
                    key={`${job._id}-${index}`}
                    className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-950/[0.05] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800 sm:p-6"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-violet-100 text-indigo-700 dark:border-indigo-900 dark:from-indigo-950 dark:to-violet-950 dark:text-indigo-300">
                        <Building2 size={22} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-bold leading-snug text-slate-900 transition group-hover:text-indigo-700 dark:text-slate-100 dark:group-hover:text-indigo-300">
                          {job.title}
                        </h3>
                        <p className="mt-1 truncate text-sm font-medium text-slate-600 dark:text-slate-400">
                          {job.company || "Company not specified"}
                        </p>
                      </div>

                      <div className="shrink-0 rounded-xl bg-indigo-50 px-2.5 py-1.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                        #{index + 1}
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-[1fr_auto] items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/60">
                      <div className="min-w-0">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Resume compatibility
                        </p>

                        <h4 className="mt-2 text-base font-bold text-slate-900 dark:text-slate-100">
                          {percentage >= 80
                            ? "Excellent match"
                            : percentage >= 60
                              ? "Good match"
                              : percentage >= 40
                                ? "Partial match"
                                : "Room to improve"}
                        </h4>

                        <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-400">
                          {matchedCount} of {requiredCount} required skills matched
                        </p>

                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-500 transition-all duration-700"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>

                      <MatchRing percentage={percentage} size="small" />
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2 text-xs text-slate-600 dark:text-slate-300">
                      {job.location && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 dark:border-slate-700 dark:bg-slate-800">
                          <MapPin size={13} className="text-indigo-500 dark:text-indigo-400" />
                          {job.location}
                        </span>
                      )}

                      {job.employmentType && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 dark:border-slate-700 dark:bg-slate-800">
                          <BriefcaseBusiness
                            size={13}
                            className="text-indigo-500 dark:text-indigo-400"
                          />
                          {job.employmentType}
                        </span>
                      )}

                      {job.workMode && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 dark:border-slate-700 dark:bg-slate-800">
                          <Clock3 size={13} className="text-indigo-500 dark:text-indigo-400" />
                          {job.workMode}
                        </span>
                      )}

                      {job.experienceLevel && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 dark:border-slate-700 dark:bg-slate-800">
                          <GraduationCap
                            size={13}
                            className="text-indigo-500 dark:text-indigo-400"
                          />
                          {job.experienceLevel}
                        </span>
                      )}
                    </div>

                    <p className="mt-4 text-sm font-semibold text-slate-700 dark:text-slate-300">
                      {formatSalary(job.salary)}
                    </p>

                    <div className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800">
                      <div className="flex items-center justify-between gap-3">
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                          Matched skills
                        </h4>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {matchedSkills.length} found
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {matchedSkills.length > 0 ? (
                          matchedSkills.slice(0, 8).map((skill, skillIndex) => (
                            <SkillPill
                              key={`${skill}-${skillIndex}`}
                              skill={skill}
                              type="matched"
                            />
                          ))
                        ) : (
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            No matching skills reported.
                          </p>
                        )}

                        {matchedSkills.length > 8 && (
                          <span className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-400">
                            +{matchedSkills.length - 8} more
                          </span>
                        )}
                      </div>
                    </div>

                    {missingSkills.length > 0 && (
                      <div className="mt-4">
                        <div className="flex items-center justify-between gap-3">
                          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                            Skills to improve
                          </h4>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {missingSkills.length} gaps
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                          {missingSkills.slice(0, 6).map((skill, skillIndex) => (
                            <SkillPill
                              key={`${skill}-${skillIndex}`}
                              skill={skill}
                              type="missing"
                            />
                          ))}

                          {missingSkills.length > 6 && (
                            <span className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-400">
                              +{missingSkills.length - 6} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="mt-auto mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                        Compare the full requirements before applying.
                      </p>

                      <Link
                        to={`/jobs/${job._id}`}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 dark:shadow-none dark:focus:ring-indigo-950"
                      >
                        View job & apply
                        <ArrowUpRight size={16} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )
        )}

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-300">
                <Sparkles size={20} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100">
                  Keep improving your profile
                </h3>
                <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  Review the skills employers require and keep your resume
                  accurate and up to date.
                </p>
              </div>
            </div>

            <Link
              to="/jobs"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:text-slate-200 dark:hover:border-indigo-800 dark:hover:bg-indigo-950/50 dark:hover:text-indigo-300"
            >
              Browse all jobs
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
