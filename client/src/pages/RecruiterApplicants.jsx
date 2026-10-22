
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  RefreshCw,
  BriefcaseBusiness,
  Mail,
  CalendarDays,
  FileText,
  LoaderCircle,
  Eye,
  Download,
} from "lucide-react";
import api from "../services/api";

const STATUSES = ["Under Review", "Shortlisted", "Rejected"];

function RecruiterApplicants() {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [applications, setApplications] = useState([]);
  const [jobInfo, setJobInfo] = useState(null);

  const [jobsLoading, setJobsLoading] = useState(true);
  const [applicantsLoading, setApplicantsLoading] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [resumeBusyId, setResumeBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("All");

  const loadJobs = useCallback(async () => {
    setJobsLoading(true);
    setError("");

    try {
      const response = await api.get("/jobs/mine");
      const list = response.data.jobs || response.data.data || [];

      setJobs(Array.isArray(list) ? list : []);

      if (Array.isArray(list) && list.length > 0) {
        setSelectedJobId((current) =>
          current && list.some((job) => job._id === current)
            ? current
            : list[0]._id
        );
      } else {
        setSelectedJobId("");
        setApplications([]);
        setJobInfo(null);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your jobs."
      );
    } finally {
      setJobsLoading(false);
    }
  }, []);

  const loadApplicants = useCallback(async () => {
    if (!selectedJobId) {
      setApplications([]);
      setJobInfo(null);
      return;
    }

    setApplicantsLoading(true);
    setError("");
    setNotice("");

    try {
      const response = await api.get(
        `/applications/job/${selectedJobId}`
      );

      setApplications(response.data.applications || []);
      setJobInfo(response.data.job || null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load applicants for this job."
      );
      setApplications([]);
      setJobInfo(null);
    } finally {
      setApplicantsLoading(false);
    }
  }, [selectedJobId]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    loadApplicants();
  }, [loadApplicants]);

  const updateStatus = async (applicationId, status) => {
    setBusyId(applicationId);
    setError("");
    setNotice("");

    try {
      await api.patch(
        `/applications/${applicationId}/status`,
        { status }
      );

      setApplications((current) =>
        current.map((application) =>
          application._id === applicationId
            ? {
                ...application,
                status,
                statusUpdatedAt: new Date().toISOString(),
              }
            : application
        )
      );

      setNotice(`Application status updated to "${status}".`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update application status."
      );
    } finally {
      setBusyId("");
    }
  };

  // Get the resume URL only after the backend verifies recruiter access.
  const getApplicantResumeUrl = async (applicationId) => {
    const response = await api.get(
      `/resumes/applicant/${applicationId}`
    );

    const resume = response.data?.resume;

    if (!resume?.fileUrl) {
      throw new Error("Resume URL was not returned by the server.");
    }

    return resume;
  };

  const viewResume = async (applicationId) => {
    setResumeBusyId(applicationId);
    setError("");
    setNotice("");

    // Open a tab immediately to avoid browser popup blocking.
    const newTab = window.open("about:blank", "_blank");

    if (newTab) {
      newTab.opener = null;
    }

    try {
      const resume = await getApplicantResumeUrl(applicationId);

      if (newTab) {
        newTab.location.href = resume.fileUrl;
        setNotice("Resume opened in a new tab.");
      } else {
        // Popup blockers may prevent opening a new tab.
        setNotice(
          "Your browser blocked the new tab. Allow pop-ups and try again."
        );
      }
    } catch (err) {
      if (newTab) newTab.close();

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to open this resume."
      );
    } finally {
      setResumeBusyId("");
    }
  };

  const downloadResume = async (applicationId) => {
    setResumeBusyId(applicationId);
    setError("");
    setNotice("");

    try {
      const resume = await getApplicantResumeUrl(applicationId);

      // Download behavior depends on Cloudinary delivery headers.
      const link = document.createElement("a");
      link.href = resume.fileUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.download = resume.fileName || "candidate-resume.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      setNotice(
        "Resume link opened. If the PDF displays instead of downloading, use the PDF viewer's download option."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to download this resume."
      );
    } finally {
      setResumeBusyId("");
    }
  };

  const filteredApplications =
    filter === "All"
      ? applications
      : applications.filter(
          (application) => application.status === filter
        );

  const fieldClass =
    "rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100";

  const statusStyle = (status) => {
    if (status === "Shortlisted") {
      return "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300";
    }
    if (status === "Rejected") {
      return "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300";
    }
    if (status === "Under Review") {
      return "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300";
    }
    if (status === "Withdrawn") {
      return "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";
    }
    return "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300";
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <Link
            to="/recruiter-dashboard"
            className="flex items-center gap-3 font-bold"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <BriefcaseBusiness size={21} />
            </span>
            JobPortal
          </Link>

          <Link
            to="/recruiter-dashboard"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-indigo-600 dark:text-slate-300"
          >
            <ArrowLeft size={16} />
            Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
        <section>
          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
            <Users size={14} />
            Recruitment workspace
          </span>

          <h1 className="mt-4 text-3xl font-bold">
            Applicant management
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Review candidates, view resumes and update application progress.
          </p>
        </section>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
          >
            {error}
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300"
          >
            {notice}
          </div>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <label
            htmlFor="applicant-job"
            className="mb-2 block text-sm font-semibold"
          >
            Select a job posting
          </label>

          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              id="applicant-job"
              value={selectedJobId}
              onChange={(event) => setSelectedJobId(event.target.value)}
              disabled={jobsLoading || jobs.length === 0}
              className={`${fieldClass} min-w-0 flex-1`}
            >
              {jobs.length === 0 && (
                <option value="">No jobs available</option>
              )}

              {jobs.map((job) => (
                <option key={job._id} value={job._id}>
                  {job.title} — {job.company}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={loadApplicants}
              disabled={jobsLoading || applicantsLoading || !selectedJobId}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={applicantsLoading ? "animate-spin" : ""}
              />
              Refresh applicants
            </button>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Total", applications.length],
            [
              "Applied",
              applications.filter((item) => item.status === "Applied").length,
            ],
            [
              "Under review",
              applications.filter((item) => item.status === "Under Review").length,
            ],
            [
              "Shortlisted",
              applications.filter((item) => item.status === "Shortlisted").length,
            ],
          ].map(([label, value]) => (
            <article
              key={label}
              className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {label}
              </p>
              <p className="mt-2 text-2xl font-bold">
                {applicantsLoading ? "—" : value}
              </p>
            </article>
          ))}
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 dark:border-slate-800 sm:flex-row sm:items-center sm:p-6">
            <div>
              <h2 className="text-lg font-bold">
                {jobInfo?.title || "Applicants"}
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {jobInfo?.company || "Select a job to see its candidates"}
              </p>
            </div>

            <select
              aria-label="Filter applicants by status"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className={fieldClass}
            >
              {[
                "All",
                "Applied",
                "Under Review",
                "Shortlisted",
                "Rejected",
                "Withdrawn",
              ].map((status) => (
                <option key={status} value={status}>
                  {status === "All" ? "All statuses" : status}
                </option>
              ))}
            </select>
          </div>

          {jobsLoading || applicantsLoading ? (
            <div className="p-12 text-center text-sm text-slate-500">
              <LoaderCircle className="mx-auto mb-3 animate-spin" size={25} />
              Loading applicants...
            </div>
          ) : !selectedJobId ? (
            <div className="p-12 text-center">
              <BriefcaseBusiness
                size={35}
                className="mx-auto text-slate-400"
              />
              <p className="mt-3 font-semibold">Create a job first</p>
              <Link
                to="/recruiter/jobs/new"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white"
              >
                Create a job
              </Link>
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="p-12 text-center">
              <Users size={35} className="mx-auto text-slate-400" />
              <p className="mt-3 font-semibold">No applicants found</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Try another status filter or check back later.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredApplications.map((application) => {
                const candidate = application.candidate || {};
                const resume = application.resume || {};
                const isWithdrawn = application.status === "Withdrawn";
                const resumeLoading = resumeBusyId === application._id;

                return (
                  <article key={application._id} className="p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                      <div className="min-w-0">
                        <h3 className="break-words font-bold">
                          {candidate.name || "Candidate"}
                        </h3>

                        {candidate.email && (
                          <a
                            href={`mailto:${candidate.email}`}
                            className="mt-2 inline-flex items-center gap-2 break-all text-sm text-indigo-600 hover:underline dark:text-indigo-400"
                          >
                            <Mail size={15} />
                            {candidate.email}
                          </a>
                        )}

                        <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays size={14} />
                            Applied{" "}
                            {application.appliedAt
                              ? new Date(application.appliedAt).toLocaleDateString()
                              : "date unavailable"}
                          </span>

                          {resume.fileName && (
                            <span className="inline-flex items-center gap-1.5">
                              <FileText size={14} />
                              {resume.fileName}
                            </span>
                          )}
                        </div>

                        {resume.fileName && (
                          <div className="mt-4 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => viewResume(application._id)}
                              disabled={resumeLoading}
                              className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-indigo-800 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
                            >
                              {resumeLoading ? (
                                <LoaderCircle size={16} className="animate-spin" />
                              ) : (
                                <Eye size={16} />
                              )}
                              View Resume
                            </button>

                            <button
                              type="button"
                              onClick={() => downloadResume(application._id)}
                              disabled={resumeLoading}
                              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
                            >
                              <Download size={16} />
                              Download Resume
                            </button>
                          </div>
                        )}

                        {Array.isArray(resume.skills) &&
                          resume.skills.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                              {resume.skills.slice(0, 10).map((skill, index) => (
                                <span
                                  key={`${skill}-${index}`}
                                  className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          )}

                        {application.coverLetter && (
                          <details className="mt-4">
                            <summary className="cursor-pointer text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                              Read cover letter
                            </summary>
                            <p className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                              {application.coverLetter}
                            </p>
                          </details>
                        )}
                      </div>

                      <div className="flex shrink-0 flex-col items-start gap-3 lg:items-end">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(application.status)}`}
                        >
                          {application.status || "Applied"}
                        </span>

                        <label className="w-full text-xs font-medium text-slate-500 dark:text-slate-400 lg:w-48">
                          Update application status
                          <select
                            className={`${fieldClass} mt-1.5 w-full`}
                            value={application.status || "Applied"}
                            disabled={isWithdrawn || Boolean(busyId)}
                            onChange={(event) =>
                              updateStatus(
                                application._id,
                                event.target.value
                              )
                            }
                          >
                            <option value={application.status}>
                              {application.status || "Applied"}
                            </option>

                            {STATUSES.filter(
                              (status) => status !== application.status
                            ).map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default RecruiterApplicants;
