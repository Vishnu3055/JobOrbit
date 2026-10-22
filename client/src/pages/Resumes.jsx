import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  FileText,
  Upload,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import api from "../services/api";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

function extractResumes(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.resumes)) return data.resumes;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.resumes)) return data.data.resumes;
  return [];
}

function getResumeName(resume) {
  return (
    resume.originalName ||
    resume.originalname ||
    resume.fileName ||
    resume.filename ||
    resume.name ||
    resume.title ||
    "Uploaded resume"
  );
}

function getResumeId(resume) {
  return resume._id || resume.id;
}

function Resumes() {
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadResumes() {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/resumes");
      setResumes(extractResumes(response.data));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load resumes. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadResumes();
  }, []);

  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0];

    setError("");
    setSuccess("");
    setFile(null);

    if (!selectedFile) return;

    const allowedExtensions = /\.(pdf|doc|docx)$/i;

    if (!allowedExtensions.test(selectedFile.name)) {
      setError("Please select a PDF, DOC, or DOCX file.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("File size must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size === 0) {
      setError("The selected file is empty.");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
  }

  async function handleUpload(event) {
    event.preventDefault();

    if (!file) {
      setError("Please select a resume before uploading.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.post("/resumes/upload", formData);

      setSuccess(
        response.data?.message || "Resume uploaded successfully."
      );
      setFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await loadResumes();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Resume upload failed. Please try again."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(resume) {
    const id = getResumeId(resume);

    if (!id) {
      setError("This resume does not have a valid ID.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${getResumeName(resume)}"?`
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");
    setSuccess("");

    try {
      const response = await api.delete(`/resumes/${id}`);

      setResumes((current) =>
        current.filter((item) => getResumeId(item) !== id)
      );

      setSuccess(
        response.data?.message || "Resume deleted successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not delete this resume."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <header className="mb-8">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
            <FileText size={28} />
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            My Resumes
          </h1>

          <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-400">
            Upload and manage your resumes to get relevant job
            recommendations.
          </p>
        </header>

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
          >
            <AlertCircle size={20} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
          >
            <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <section className="mb-10 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <h2 className="text-xl font-semibold">Upload a new resume</h2>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Supported formats: PDF, DOC, DOCX. Maximum size: 5 MB.
          </p>

          <form onSubmit={handleUpload} className="mt-6">
            <label
              htmlFor="resume-file"
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center transition hover:border-blue-400 hover:bg-blue-50/50 dark:border-slate-700 dark:bg-slate-950 dark:hover:border-blue-500 dark:hover:bg-blue-950/20"
            >
              <Upload
                size={34}
                className="mb-3 text-blue-600 dark:text-blue-400"
              />

              <span className="font-semibold">
                {file ? file.name : "Choose your resume"}
              </span>

              <span className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                {file
                  ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
                  : "Click here to browse files"}
              </span>

              <input
                ref={fileInputRef}
                id="resume-file"
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            <button
              type="submit"
              disabled={!file || uploading}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {uploading ? (
                <>
                  <RefreshCw size={18} className="animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={18} />
                  Upload Resume
                </>
              )}
            </button>
          </form>
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold">Uploaded resumes</h2>

            <button
              type="button"
              onClick={loadResumes}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              Loading your resumes...
            </div>
          ) : resumes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <FileText
                size={36}
                className="mx-auto mb-3 text-slate-400"
              />
              <h3 className="font-semibold">No resumes uploaded yet</h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Choose a file above to upload your first resume.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {resumes.map((resume, index) => {
                const id = getResumeId(resume);

                return (
                  <article
                    key={id || index}
                    className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                        <FileText size={24} />
                      </div>

                      <div className="min-w-0">
                        <p className="break-words font-semibold">
                          {getResumeName(resume)}
                        </p>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {resume.createdAt
                            ? `Uploaded ${new Date(
                                resume.createdAt
                              ).toLocaleDateString()}`
                            : "Saved resume"}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(resume)}
                      disabled={!id || deletingId === id}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      <Trash2 size={16} />
                      {deletingId === id ? "Deleting..." : "Delete"}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <div className="mt-8">
          <Link
            to="/recommended-jobs"
            className="font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            View recommended jobs →
          </Link>
        </div>
      </div>
    </main>
  );
}

export default Resumes;
