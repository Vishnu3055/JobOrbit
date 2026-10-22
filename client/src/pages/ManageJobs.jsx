
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Save,
  LoaderCircle,
} from "lucide-react";
import api from "../services/api";

const STATUSES = ["Draft", "Published", "Closed"];

function ManageJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");
  const [editingJob, setEditingJob] = useState(null);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/jobs/mine");
      const list = response.data.jobs || response.data.data || [];

      setJobs(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load jobs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const updateStatus = async (job, status) => {
    setBusyId(job._id);
    setError("");
    setNotice("");

    try {
      await api.patch(`/jobs/${job._id}`, { status });

      setJobs((current) =>
        current.map((item) =>
          item._id === job._id ? { ...item, status } : item
        )
      );

      setNotice(`"${job.title}" status updated to ${status}.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update the job status."
      );
    } finally {
      setBusyId("");
    }
  };

  const deleteJob = async (job) => {
    const confirmed = window.confirm(
      `Delete "${job.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setBusyId(job._id);
    setError("");
    setNotice("");

    try {
      await api.delete(`/jobs/${job._id}`);

      setJobs((current) =>
        current.filter((item) => item._id !== job._id)
      );

      setNotice(`"${job.title}" was deleted.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete the job."
      );
    } finally {
      setBusyId("");
    }
  };

  const startEditing = (job) => {
    setError("");
    setNotice("");

    setEditingJob({
      _id: job._id,
      title: job.title || "",
      company: job.company || "",
      location: job.location || "",
      description: job.description || "",
      employmentType: job.employmentType || "Full-time",
      workMode: job.workMode || "On-site",
      experienceLevel: job.experienceLevel || "Fresher",
      status: job.status || "Draft",
      salaryMin: job.salary?.min ?? "",
      salaryMax: job.salary?.max ?? "",
      requiredSkills: (job.requiredSkills || []).join(", "),
      qualifications: (job.qualifications || []).join("\n"),
      openings: job.openings ?? 1,
      applicationDeadline: job.applicationDeadline
        ? new Date(job.applicationDeadline).toISOString().slice(0, 10)
        : "",
    });
  };

  const saveEditing = async (e) => {
    e.preventDefault();

    if (!editingJob) return;

    setBusyId(editingJob._id);
    setError("");
    setNotice("");

    try {
      const payload = {
        title: editingJob.title.trim(),
        company: editingJob.company.trim(),
        location: editingJob.location.trim(),
        description: editingJob.description.trim(),
        employmentType: editingJob.employmentType,
        workMode: editingJob.workMode,
        experienceLevel: editingJob.experienceLevel,
        status: editingJob.status,
        salary: {
          min: Number(editingJob.salaryMin || 0),
          max: Number(editingJob.salaryMax || 0),
          currency: "INR",
        },
        requiredSkills: editingJob.requiredSkills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
        qualifications: editingJob.qualifications
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
        openings: Number(editingJob.openings),
        applicationDeadline:
          editingJob.applicationDeadline || null,
      };

      const response = await api.patch(
        `/jobs/${editingJob._id}`,
        payload
      );

      const updatedJob =
        response.data.job ||
        response.data.data ||
        response.data.updatedJob;

      setJobs((current) =>
        current.map((job) =>
          job._id === editingJob._id
            ? { ...job, ...payload, ...(updatedJob || {}) }
            : job
        )
      );

      setNotice("Job updated successfully.");
      setEditingJob(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save job changes."
      );
    } finally {
      setBusyId("");
    }
  };

  const fieldClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100";

  const labelClass =
    "mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-8">
          <Link
            to="/recruiter-dashboard"
            className="inline-flex items-center gap-2 font-bold"
          >
            <BriefcaseBusiness className="text-indigo-600 dark:text-indigo-400" />
            JobPortal
          </Link>

          <Link
            to="/recruiter/jobs/new"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus size={17} />
            <span className="hidden sm:inline">Post a job</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
        <Link
          to="/recruiter-dashboard"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        <section>
          <h1 className="text-3xl font-bold">Manage jobs</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Edit your postings, manage their status, and remove jobs you no
            longer need.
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

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 p-5 dark:border-slate-800">
            <div>
              <h2 className="font-bold">Your postings</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {jobs.length} job{jobs.length === 1 ? "" : "s"} found
              </p>
            </div>

            <button
              type="button"
              onClick={loadJobs}
              disabled={loading || Boolean(busyId)}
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
            <div className="p-12 text-center text-sm text-slate-500">
              Loading jobs...
            </div>
          ) : jobs.length === 0 ? (
            <div className="p-12 text-center">
              <BriefcaseBusiness
                size={36}
                className="mx-auto text-slate-400"
              />
              <p className="mt-3 font-semibold">No jobs found</p>
              <Link
                to="/recruiter/jobs/new"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"
              >
                <Plus size={16} />
                Create a job
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-4">Job</th>
                    <th className="px-5 py-4">Location</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Change status</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {jobs.map((job) => (
                    <tr key={job._id}>
                      <td className="px-5 py-4">
                        <p className="font-semibold">{job.title}</p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {job.company}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        {job.location || "Not specified"}
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold dark:bg-slate-800">
                          {job.status || "Draft"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <select
                          aria-label={`Change status for ${job.title}`}
                          className={fieldClass}
                          value={job.status || "Draft"}
                          disabled={busyId === job._id || Boolean(busyId)}
                          onChange={(e) =>
                            updateStatus(job, e.target.value)
                          }
                        >
                          {STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            title="Edit job"
                            aria-label={`Edit ${job.title}`}
                            disabled={Boolean(busyId)}
                            onClick={() => startEditing(job)}
                            className="rounded-lg border border-slate-200 p-2 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-indigo-500/10"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            title="Delete job"
                            aria-label={`Delete ${job.title}`}
                            disabled={Boolean(busyId)}
                            onClick={() => deleteJob(job)}
                            className="rounded-lg border border-slate-200 p-2 text-rose-600 hover:bg-rose-50 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-rose-500/10"
                          >
                            {busyId === job._id ? (
                              <LoaderCircle size={16} className="animate-spin" />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {editingJob && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 p-4 sm:p-8">
            <div className="mx-auto my-4 max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-200 p-5 dark:border-slate-800">
                <div>
                  <h2 className="text-lg font-bold">Edit job</h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Update the job information below.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setEditingJob(null)}
                  className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Close edit form"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={saveEditing} className="space-y-5 p-5 sm:p-7">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className={labelClass} htmlFor="edit-title">
                      Job title *
                    </label>
                    <input
                      id="edit-title"
                      className={fieldClass}
                      value={editingJob.title}
                      onChange={(e) =>
                        setEditingJob({ ...editingJob, title: e.target.value })
                      }
                      maxLength={150}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="edit-company">
                      Company *
                    </label>
                    <input
                      id="edit-company"
                      className={fieldClass}
                      value={editingJob.company}
                      onChange={(e) =>
                        setEditingJob({ ...editingJob, company: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="edit-location">
                      Location *
                    </label>
                    <input
                      id="edit-location"
                      className={fieldClass}
                      value={editingJob.location}
                      onChange={(e) =>
                        setEditingJob({ ...editingJob, location: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="edit-employment">
                      Employment type
                    </label>
                    <select
                      id="edit-employment"
                      className={fieldClass}
                      value={editingJob.employmentType}
                      onChange={(e) =>
                        setEditingJob({
                          ...editingJob,
                          employmentType: e.target.value,
                        })
                      }
                    >
                      {["Full-time", "Part-time", "Internship", "Contract"].map(
                        (value) => (
                          <option key={value}>{value}</option>
                        )
                      )}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="edit-workmode">
                      Work mode
                    </label>
                    <select
                      id="edit-workmode"
                      className={fieldClass}
                      value={editingJob.workMode}
                      onChange={(e) =>
                        setEditingJob({ ...editingJob, workMode: e.target.value })
                      }
                    >
                      {["On-site", "Remote", "Hybrid"].map((value) => (
                        <option key={value}>{value}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="edit-experience">
                      Experience level
                    </label>
                    <select
                      id="edit-experience"
                      className={fieldClass}
                      value={editingJob.experienceLevel}
                      onChange={(e) =>
                        setEditingJob({
                          ...editingJob,
                          experienceLevel: e.target.value,
                        })
                      }
                    >
                      {["Fresher", "Entry-level", "Mid-level", "Senior"].map(
                        (value) => (
                          <option key={value}>{value}</option>
                        )
                      )}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="edit-status">
                      Status
                    </label>
                    <select
                      id="edit-status"
                      className={fieldClass}
                      value={editingJob.status}
                      onChange={(e) =>
                        setEditingJob({ ...editingJob, status: e.target.value })
                      }
                    >
                      {STATUSES.map((status) => (
                        <option key={status}>{status}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="edit-salary-min">
                      Minimum salary (₹/year)
                    </label>
                    <input
                      id="edit-salary-min"
                      type="number"
                      min="0"
                      className={fieldClass}
                      value={editingJob.salaryMin}
                      onChange={(e) =>
                        setEditingJob({
                          ...editingJob,
                          salaryMin: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="edit-salary-max">
                      Maximum salary (₹/year)
                    </label>
                    <input
                      id="edit-salary-max"
                      type="number"
                      min="0"
                      className={fieldClass}
                      value={editingJob.salaryMax}
                      onChange={(e) =>
                        setEditingJob({
                          ...editingJob,
                          salaryMax: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="edit-openings">
                      Openings
                    </label>
                    <input
                      id="edit-openings"
                      type="number"
                      min="1"
                      step="1"
                      className={fieldClass}
                      value={editingJob.openings}
                      onChange={(e) =>
                        setEditingJob({
                          ...editingJob,
                          openings: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass} htmlFor="edit-deadline">
                      Application deadline
                    </label>
                    <input
                      id="edit-deadline"
                      type="date"
                      className={fieldClass}
                      value={editingJob.applicationDeadline}
                      onChange={(e) =>
                        setEditingJob({
                          ...editingJob,
                          applicationDeadline: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass} htmlFor="edit-skills">
                      Required skills (comma-separated)
                    </label>
                    <input
                      id="edit-skills"
                      className={fieldClass}
                      value={editingJob.requiredSkills}
                      onChange={(e) =>
                        setEditingJob({
                          ...editingJob,
                          requiredSkills: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass} htmlFor="edit-qualifications">
                      Qualifications (one per line)
                    </label>
                    <textarea
                      id="edit-qualifications"
                      rows={3}
                      className={fieldClass}
                      value={editingJob.qualifications}
                      onChange={(e) =>
                        setEditingJob({
                          ...editingJob,
                          qualifications: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass} htmlFor="edit-description">
                      Job description *
                    </label>
                    <textarea
                      id="edit-description"
                      rows={6}
                      className={fieldClass}
                      value={editingJob.description}
                      onChange={(e) =>
                        setEditingJob({
                          ...editingJob,
                          description: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end dark:border-slate-800">
                  <button
                    type="button"
                    disabled={Boolean(busyId)}
                    onClick={() => setEditingJob(null)}
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={Boolean(busyId)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {busyId ? (
                      <LoaderCircle size={17} className="animate-spin" />
                    ) : (
                      <Save size={17} />
                    )}
                    Save changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default ManageJobs;
