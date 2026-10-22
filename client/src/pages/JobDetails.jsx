import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  MapPin,
  Clock3,
  Users,
  CalendarDays,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  Building2,
  Send,
  Target,
  GraduationCap,
  RotateCcw,
} from "lucide-react";

function MatchRing({ percentage }) {
  const score = Math.min(100, Math.max(0, Number(percentage) || 0));
  const circumference = 2 * Math.PI * 48;
  const offset = circumference * (1 - score / 100);

  const scoreLabel =
    score >= 80
      ? "Excellent match"
      : score >= 60
        ? "Good match"
        : score >= 40
          ? "Partial match"
          : "Needs improvement";

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-40 w-40">
        <svg
          viewBox="0 0 120 120"
          className="h-full w-full -rotate-90"
          role="img"
          aria-label={`Resume match score: ${score}%`}
        >
          <defs>
            <linearGradient
              id="matchGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>

          <circle
            cx="60"
            cy="60"
            r="48"
            fill="none"
            stroke="var(--match-track, #e2e8f0)"
            strokeWidth="9"
          />

          <circle
            cx="60"
            cy="60"
            r="48"
            fill="none"
            stroke="url(#matchGradient)"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            {score}%
          </span>
          <span className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Match score
          </span>
        </div>
      </div>

      <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
        <Sparkles size={13} />
        {scoreLabel}
      </div>
    </div>
  );
}

function InfoCard({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 transition-colors dark:border-slate-700 dark:bg-slate-800">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">
        <Icon size={19} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-400 dark:text-slate-500">
          {label}
        </p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-800 dark:text-slate-200">
          {value ?? "Not specified"}
        </p>
      </div>
    </div>
  );
}

function SkillList({ title, skills, type }) {
  const matched = type === "matched";
  const borderColor = matched
    ? "border-emerald-200 dark:border-emerald-800"
    : "border-amber-200 dark:border-amber-800";
  const background = matched
    ? "bg-emerald-50 dark:bg-emerald-950/30"
    : "bg-amber-50 dark:bg-amber-950/30";
  const textColor = matched
    ? "text-emerald-700 dark:text-emerald-300"
    : "text-amber-700 dark:text-amber-300";
  const Icon = matched ? CheckCircle2 : AlertCircle;

  return (
    <div className={`rounded-2xl border ${borderColor} ${background} p-5`}>
      <div className="flex items-center gap-2">
        <Icon size={18} className={textColor} />
        <h3 className={`font-bold ${textColor}`}>{title}</h3>
        <span className={`ml-auto text-sm font-semibold ${textColor}`}>
          {skills.length}
        </span>
      </div>

      {skills.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {skills.map((skill, index) => (
            <span
              key={`${skill}-${index}`}
              className={`rounded-lg border ${borderColor} bg-white px-3 py-2 text-xs font-medium ${textColor} dark:bg-slate-900`}
            >
              {skill}
            </span>
          ))}
        </div>
      ) : (
        <p className={`mt-4 text-sm ${textColor}`}>
          {matched
            ? "No matching skills were detected."
            : "No missing skills were reported."}
        </p>
      )}
    </div>
  );
}

function LoadingState() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 dark:bg-slate-950 sm:px-8">
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="h-4 w-28 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="h-5 w-32 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-5 h-9 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-4 h-4 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-8 h-24 rounded-2xl bg-slate-100 dark:bg-slate-800" />
          <div className="mt-8 h-5 w-40 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-4 h-24 rounded-xl bg-slate-100 dark:bg-slate-800" />
        </div>
      </div>
    </main>
  );
}

export default function JobDetails() {
  const { jobId } = useParams();
  const { accessToken } = useAuth();

  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState("");
  const [coverLetter, setCoverLetter] = useState("");

  const [applicationLoading, setApplicationLoading] = useState(false);
  const [applicationMessage, setApplicationMessage] = useState("");
  const [applicationError, setApplicationError] = useState("");

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [matchData, setMatchData] = useState(null);
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchError, setMatchError] = useState("");

  useEffect(() => {
    if (!accessToken) {
      setResumes([]);
      setSelectedResume("");
      return;
    }

    const controller = new AbortController();

    const fetchResumes = async () => {
      try {
        const response = await api.get("/resumes", {
          signal: controller.signal,
        });

        const resumeList = Array.isArray(response.data.resumes)
          ? response.data.resumes
          : [];

        setResumes(resumeList);
        setSelectedResume((current) =>
          resumeList.some((resume) => resume._id === current)
            ? current
            : resumeList[0]?._id || ""
        );
      } catch (err) {
        if (err.code !== "ERR_CANCELED" && !controller.signal.aborted) {
          setApplicationError(
            err.response?.data?.message ||
              "Unable to load your resumes."
          );
        }
      }
    };

    fetchResumes();

    return () => controller.abort();
  }, [accessToken]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchJob = async () => {
      try {
        setLoading(true);
        setError("");
        setJob(null);

        const response = await api.get(`/jobs/${jobId}`, {
          signal: controller.signal,
        });

        setJob(response.data.job || response.data);
      } catch (err) {
        if (err.code !== "ERR_CANCELED") {
          setError(
            err.response?.data?.message ||
              "Unable to load this job. Please try again."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchJob();

    return () => controller.abort();
  }, [jobId]);

  const handleCheckMatch = async () => {
    if (!selectedResume) {
      setMatchError("Please select a resume first.");
      return;
    }

    try {
      setMatchLoading(true);
      setMatchError("");
      setMatchData(null);

      const response = await api.get(
        `/applications/job/${jobId}/match`,
        { params: { resumeId: selectedResume } }
      );

      setMatchData(response.data);
    } catch (err) {
      setMatchError(
        err.response?.data?.message ||
          "Unable to calculate your resume match."
      );
    } finally {
      setMatchLoading(false);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setApplicationMessage("");
    setApplicationError("");

    if (!selectedResume) {
      setApplicationError("Please select a resume before applying.");
      return;
    }

    try {
      setApplicationLoading(true);

      const response = await api.post("/applications", {
        jobId: job._id,
        resumeId: selectedResume,
        coverLetter: coverLetter.trim(),
      });

      setApplicationMessage(
        response.data.message ||
          "Application submitted successfully!"
      );
    } catch (err) {
      setApplicationError(
        err.response?.data?.message ||
          "Unable to submit your application."
      );
    } finally {
      setApplicationLoading(false);
    }
  };

  const resetMatch = () => {
    setMatchData(null);
    setMatchError("");
  };

  const formatSalary = (amount) =>
    new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 0,
    }).format(amount);

  if (loading) return <LoadingState />;

  if (error || !job) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-16 dark:bg-slate-950 sm:px-8">
        <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-300">
            <AlertCircle size={26} />
          </div>
          <h1 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
            Unable to open this opportunity
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {error || "Job not found."}
          </p>
          <Link
            to="/jobs"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <ArrowLeft size={16} />
            Back to jobs
          </Link>
        </div>
      </main>
    );
  }

  const salary = job.salary;
  const hasSalary = salary && (salary.min != null || salary.max != null);

  const salaryText = hasSalary
    ? `${salary.currency || "INR"} ${
        salary.min != null ? formatSalary(salary.min) : "—"
      } – ${salary.max != null ? formatSalary(salary.max) : "—"}`
    : "Not specified";

  const qualifications = Array.isArray(job.qualifications)
    ? job.qualifications
    : [];

  const requiredSkills = Array.isArray(job.requiredSkills)
    ? job.requiredSkills
    : [];

  const matchedSkills = Array.isArray(matchData?.matchedSkills)
    ? matchData.matchedSkills
    : [];

  const missingSkills = Array.isArray(matchData?.missingSkills)
    ? matchData.missingSkills
    : [];

  const hasValidScore =
    matchData &&
    matchData.matchPercentage != null &&
    Number.isFinite(Number(matchData.matchPercentage));

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        <Link
          to="/jobs"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-300"
        >
          <ArrowLeft size={16} />
          All jobs
        </Link>

        <section className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900">
          <div className="h-2 bg-gradient-to-r from-indigo-600 via-violet-500 to-purple-500" />

          <div className="p-5 sm:p-8 lg:p-10">
            <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-start">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap gap-2">
                  {job.experienceLevel && (
                    <span className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
                      {job.experienceLevel}
                    </span>
                  )}
                  {job.workMode && (
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {job.workMode}
                    </span>
                  )}
                  {job.employmentType && (
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {job.employmentType}
                    </span>
                  )}
                </div>

                <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                  {job.title}
                </h1>

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
                    <Building2 size={17} className="text-indigo-500" />
                    {job.company || "Company not specified"}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <MapPin size={17} />
                    {job.location || "Location not specified"}
                  </span>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <span className="rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                    {salaryText}
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    <BriefcaseBusiness size={16} />
                    Job opportunity
                  </span>
                </div>
              </div>

              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-violet-100 text-indigo-700 dark:border-indigo-500/20 dark:from-indigo-500/15 dark:to-violet-500/15 dark:text-indigo-300">
                <BriefcaseBusiness size={29} />
              </div>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <InfoCard icon={MapPin} label="Location" value={job.location} />
              <InfoCard icon={Clock3} label="Work arrangement" value={job.workMode} />
              <InfoCard icon={GraduationCap} label="Experience" value={job.experienceLevel} />
              <InfoCard icon={Users} label="Openings" value={job.openings} />
            </div>
          </div>
        </section>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">
                  <FileText size={20} />
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  About this role
                </h2>
              </div>

              <div className="mt-5 whitespace-pre-line text-sm leading-7 text-slate-600 dark:text-slate-300">
                {job.description || "No job description provided."}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300">
                  <Target size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    Required skills
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Core skills listed for this position
                  </p>
                </div>
              </div>

              {requiredSkills.length > 0 ? (
                <div className="mt-5 flex flex-wrap gap-2">
                  {requiredSkills.map((skill, index) => (
                    <span
                      key={`${skill}-${index}`}
                      className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-3 py-2 text-sm font-medium text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
                  No specific skills listed.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300">
                  <GraduationCap size={20} />
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Qualifications
                </h2>
              </div>

              {qualifications.length > 0 ? (
                <ul className="mt-5 space-y-3">
                  {qualifications.map((item, index) => (
                    <li
                      key={`${item}-${index}`}
                      className="flex items-start gap-3 text-sm leading-6 text-slate-600 dark:text-slate-300"
                    >
                      <CheckCircle2
                        size={17}
                        className="mt-1 shrink-0 text-emerald-500"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
                  No additional qualifications specified.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Job information
              </h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <InfoCard
                  icon={CalendarDays}
                  label="Application deadline"
                  value={
                    job.applicationDeadline
                      ? new Date(job.applicationDeadline).toLocaleDateString("en-IN")
                      : "Not specified"
                  }
                />
                <InfoCard
                  icon={Users}
                  label="Available openings"
                  value={job.openings ?? "Not specified"}
                />
              </div>
            </section>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200 dark:shadow-none">
                  <Sparkles size={19} />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 dark:text-white">
                    Resume match
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Check your compatibility
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-500 dark:text-slate-400">
                Select your resume to see how closely your skills align
                with this job's requirements.
              </p>

              <label
                htmlFor="matchResume"
                className="mt-5 block text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Choose resume
              </label>

              <select
                id="matchResume"
                value={selectedResume}
                onChange={(e) => {
                  setSelectedResume(e.target.value);
                  resetMatch();
                  setApplicationMessage("");
                }}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-indigo-500/10"
              >
                <option value="">Select a resume</option>
                {resumes.map((resume) => (
                  <option key={resume._id} value={resume._id}>
                    {resume.fileName || "My resume"}
                  </option>
                ))}
              </select>

              {!accessToken && (
                <p className="mt-3 text-sm text-amber-700 dark:text-amber-300">
                  Please log in to analyze your resume.
                </p>
              )}

              {accessToken && resumes.length === 0 && (
                <div className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
                  Upload a resume before checking your match or applying.
                  <Link
                    to="/dashboard"
                    className="mt-2 inline-flex items-center gap-1 font-semibold underline"
                  >
                    Go to dashboard <ArrowUpRight size={14} />
                  </Link>
                </div>
              )}

              <button
                type="button"
                onClick={handleCheckMatch}
                disabled={
                  matchLoading ||
                  !accessToken ||
                  !selectedResume ||
                  resumes.length === 0
                }
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-50 dark:focus:ring-indigo-500/20"
              >
                {matchLoading ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    Analyzing resume...
                  </>
                ) : (
                  <>
                    <Target size={17} />
                    Analyze my resume
                  </>
                )}
              </button>

              {matchError && (
                <p
                  className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
                  role="alert"
                >
                  {matchError}
                </p>
              )}

              {matchData && (
                <div className="mt-6 border-t border-slate-100 pt-6 dark:border-slate-800">
                  {hasValidScore ? (
                    <MatchRing percentage={matchData.matchPercentage} />
                  ) : (
                    <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
                      The analysis returned skill data but no valid match
                      percentage. Please check the backend response.
                    </p>
                  )}

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-center dark:border-emerald-900/50 dark:bg-emerald-950/30">
                      <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                        {matchedSkills.length}
                      </p>
                      <p className="mt-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                        Matched skills
                      </p>
                    </div>

                    <div className="rounded-xl border border-amber-100 bg-amber-50 p-3 text-center dark:border-amber-900/50 dark:bg-amber-950/30">
                      <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">
                        {missingSkills.length}
                      </p>
                      <p className="mt-1 text-xs font-medium text-amber-700 dark:text-amber-300">
                        Missing skills
                      </p>
                    </div>
                  </div>

                  {matchData.totalMatchedSkills != null &&
                    matchData.totalRequiredSkills != null && (
                      <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
                        {matchData.totalMatchedSkills} of{" "}
                        {matchData.totalRequiredSkills} required skills
                        matched
                      </p>
                    )}

                  <div className="mt-5 space-y-4">
                    <SkillList
                      title="Matched skills"
                      skills={matchedSkills}
                      type="matched"
                    />
                    <SkillList
                      title="Skills to improve"
                      skills={missingSkills}
                      type="missing"
                    />
                  </div>

                  {missingSkills.length > 0 && (
                    <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50 p-4 dark:border-indigo-500/20 dark:bg-indigo-500/10">
                      <p className="text-sm font-bold text-indigo-900 dark:text-indigo-200">
                        Your next step
                      </p>
                      <p className="mt-2 text-sm leading-6 text-indigo-800 dark:text-indigo-300">
                        Focus on learning {missingSkills.join(", ")}. Add
                        these skills to your resume only after you have
                        genuinely learned them.
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleCheckMatch}
                    disabled={matchLoading}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <RotateCcw size={15} />
                    Re-analyze resume
                  </button>
                </div>
              )}
            </section>

            <section
              id="apply"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
            >
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Ready to apply?
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                Choose your resume and send your application to the
                recruiter.
              </p>

              <form onSubmit={handleApply} className="mt-5">
                <label
                  htmlFor="applicationResume"
                  className="block text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Application resume
                </label>

                <select
                  id="applicationResume"
                  value={selectedResume}
                  onChange={(e) => {
                    setSelectedResume(e.target.value);
                    resetMatch();
                    setApplicationMessage("");
                  }}
                  required
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-indigo-500/10"
                >
                  <option value="">Select a resume</option>
                  {resumes.map((resume) => (
                    <option key={resume._id} value={resume._id}>
                      {resume.fileName || "My resume"}
                    </option>
                  ))}
                </select>

                <label
                  htmlFor="coverLetter"
                  className="mt-5 block text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Cover letter
                  <span className="ml-1 font-normal text-slate-400">
                    (optional)
                  </span>
                </label>

                <textarea
                  id="coverLetter"
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  maxLength={3000}
                  rows={5}
                  placeholder="Tell the recruiter why you're a good fit..."
                  className="mt-2 w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm leading-6 text-slate-800 outline-none placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-indigo-500/10"
                />

                <p className="mt-1 text-right text-xs text-slate-400 dark:text-slate-500">
                  {coverLetter.length}/3000
                </p>

                {applicationMessage && (
                  <div
                    className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300"
                    role="status"
                  >
                    <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                    <span>{applicationMessage}</span>
                  </div>
                )}

                {applicationError && (
                  <div
                    className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
                    role="alert"
                  >
                    <AlertCircle size={18} className="mt-0.5 shrink-0" />
                    <span>{applicationError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={
                    applicationLoading ||
                    !accessToken ||
                    resumes.length === 0 ||
                    !selectedResume
                  }
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-50 dark:focus:ring-indigo-500/20"
                >
                  {applicationLoading ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Submitting application...
                    </>
                  ) : (
                    <>
                      <Send size={17} />
                      Apply Now
                      <ArrowUpRight size={16} />
                    </>
                  )}
                </button>

                {!accessToken && (
                  <p className="mt-3 text-center text-sm text-slate-500 dark:text-slate-400">
                    <Link
                      to="/login"
                      className="font-semibold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300"
                    >
                      Log in
                    </Link>{" "}
                    to apply for this opportunity.
                  </p>
                )}
              </form>
            </section>
          </aside>
        </div>

        <div className="mt-8">
          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-300"
          >
            <ArrowLeft size={16} />
            Explore more opportunities
          </Link>
        </div>
      </div>
    </main>
  );
}
