
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  MapPin,
  Building2,
  FileText,
  LoaderCircle,
  Save,
  Send,
} from "lucide-react";
import api from "../services/api";

const initialForm = {
  title: "",
  company: "",
  location: "",
  employmentType: "Full-time",
  workMode: "On-site",
  experienceLevel: "Fresher",
  salaryMin: "",
  salaryMax: "",
  requiredSkills: "",
  qualifications: "",
  openings: "1",
  applicationDeadline: "",
  description: "",
};

function CreateJob() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errorMessage) setErrorMessage("");
  };

  const handleSubmit = async (e, status) => {
    e.preventDefault();
    setErrorMessage("");
    setSubmitting(true);

    try {
      const payload = {
        title: formData.title.trim(),
        company: formData.company.trim(),
        location: formData.location.trim(),
        employmentType: formData.employmentType,
        workMode: formData.workMode,
        experienceLevel: formData.experienceLevel,
        salary: {
          min: Number(formData.salaryMin || 0),
          max: Number(formData.salaryMax || 0),
          currency: "INR",
        },
        requiredSkills: formData.requiredSkills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
        qualifications: formData.qualifications
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
        openings: Number(formData.openings),
        applicationDeadline: formData.applicationDeadline || undefined,
        description: formData.description.trim(),
        status,
      };

      const response = await api.post("/jobs", payload);

      if (response.data?.success === false) {
        throw new Error(
          response.data.message || "Unable to create the job."
        );
      }

      navigate("/recruiter-dashboard", { replace: true });
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Something went wrong while creating the job."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-indigo-400";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300";

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/recruiter-dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
        >
          <ArrowLeft size={17} />
          Back to recruiter dashboard
        </Link>

        <div className="mb-8 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white sm:p-8">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
            <BriefcaseBusiness size={25} />
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">
            Create a job posting
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-indigo-100">
            Share the opportunity details to help candidates understand
            the role and decide whether it matches their skills.
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {errorMessage}
          </div>
        )}

        <form
          onSubmit={(e) => handleSubmit(e, "Published")}
          className="space-y-7"
        >
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <Building2 className="text-indigo-600 dark:text-indigo-400" size={22} />
              <div>
                <h2 className="font-bold">Basic information</h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Tell candidates about the role and company.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="title">
                  Job title *
                </label>
                <input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g. Full Stack Developer"
                  maxLength={150}
                  required
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="company">
                  Company name *
                </label>
                <input
                  id="company"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g. Acme Technologies"
                  required
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="location">
                  <span className="inline-flex items-center gap-2">
                    <MapPin size={15} />
                    Job location *
                  </span>
                </label>
                <input
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g. Lucknow, Uttar Pradesh"
                  required
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="employmentType">
                  Employment type *
                </label>
                <select
                  id="employmentType"
                  name="employmentType"
                  value={formData.employmentType}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Internship</option>
                  <option>Contract</option>
                </select>
              </div>

              <div>
                <label className={labelClass} htmlFor="workMode">
                  Work mode *
                </label>
                <select
                  id="workMode"
                  name="workMode"
                  value={formData.workMode}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option>On-site</option>
                  <option>Remote</option>
                  <option>Hybrid</option>
                </select>
              </div>

              <div>
                <label className={labelClass} htmlFor="experienceLevel">
                  Experience level *
                </label>
                <select
                  id="experienceLevel"
                  name="experienceLevel"
                  value={formData.experienceLevel}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option>Fresher</option>
                  <option>Entry-level</option>
                  <option>Mid-level</option>
                  <option>Senior</option>
                </select>
              </div>

              <div>
                <label className={labelClass} htmlFor="openings">
                  Number of openings *
                </label>
                <input
                  id="openings"
                  name="openings"
                  type="number"
                  min="1"
                  step="1"
                  value={formData.openings}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <FileText className="text-indigo-600 dark:text-indigo-400" size={22} />
              <div>
                <h2 className="font-bold">Compensation and requirements</h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Add salary details, skills and qualifications.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="salaryMin">
                  Minimum salary (₹ per year)
                </label>
                <input
                  id="salaryMin"
                  name="salaryMin"
                  type="number"
                  min="0"
                  step="any"
                  value={formData.salaryMin}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g. 300000"
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="salaryMax">
                  Maximum salary (₹ per year)
                </label>
                <input
                  id="salaryMax"
                  name="salaryMax"
                  type="number"
                  min="0"
                  step="any"
                  value={formData.salaryMax}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="e.g. 600000"
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="requiredSkills">
                  Required skills
                </label>
                <input
                  id="requiredSkills"
                  name="requiredSkills"
                  value={formData.requiredSkills}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="JavaScript, React, Node.js, MongoDB"
                />
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Separate skills with commas.
                </p>
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="qualifications">
                  Qualifications
                </label>
                <textarea
                  id="qualifications"
                  name="qualifications"
                  rows={3}
                  value={formData.qualifications}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder={"B.Tech or equivalent degree\nKnowledge of relevant technologies"}
                />
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Enter one qualification per line.
                </p>
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="applicationDeadline">
                  Application deadline
                </label>
                <input
                  id="applicationDeadline"
                  name="applicationDeadline"
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={formData.applicationDeadline}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <FileText className="text-indigo-600 dark:text-indigo-400" size={22} />
              <div>
                <h2 className="font-bold">Job description</h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Explain the responsibilities and expectations.
                </p>
              </div>
            </div>

            <label className={labelClass} htmlFor="description">
              Description *
            </label>
            <textarea
              id="description"
              name="description"
              rows={8}
              value={formData.description}
              onChange={handleChange}
              className={inputClass}
              placeholder="Describe the role, responsibilities, expectations and benefits..."
              required
            />
          </section>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={submitting}
              onClick={(e) => handleSubmit(e, "Draft")}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {submitting ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}
              Save as draft
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Send size={17} />
              )}
              {submitting ? "Saving..." : "Publish job"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateJob;
