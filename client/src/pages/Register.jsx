import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Briefcase,
  CheckCircle,
  Users,
  TrendingUp,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { Turnstile } from "@marsidev/react-turnstile";
import { registerUser } from "../services/authService";

function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "candidate",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrorMessage("");
  };

  const getPasswordStrength = (password) => {
    if (!password) return { label: "", width: "0%", color: "bg-slate-200" };

    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 1) {
      return { label: "Weak", width: "25%", color: "bg-red-500" };
    }

    if (score <= 3) {
      return { label: "Medium", width: "65%", color: "bg-amber-500" };
    }

    return { label: "Strong", width: "100%", color: "bg-emerald-500" };
  };

  const passwordStrength = getPasswordStrength(formData.password);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    if (!turnstileToken) {
      setErrorMessage("Please complete human verification.");
      return;
    }

    setLoading(true);

    try {
      const data = await registerUser({
        ...formData,
        turnstileToken,
      });

      setSuccessMessage(
        data?.message ||
          "Registration successful! Please verify your email."
      );

      window.setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-7xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50 lg:grid-cols-2">

        {/* Left branding panel */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-10 text-white lg:flex xl:p-14">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
          <div className="absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-violet-600/20 blur-3xl" />

          <Link to="/" className="relative flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-950/40">
              <Briefcase size={23} />
            </div>

            <div>
              <p className="text-xl font-bold tracking-tight">JobPortal</p>
              <p className="text-xs text-slate-400">
                Your next chapter starts here
              </p>
            </div>
          </Link>

          <div className="relative my-12 max-w-lg">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-indigo-200">
              <Sparkles size={14} />
              FIND. APPLY. GROW.
            </span>

            <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
              Your next opportunity
              <span className="block bg-gradient-to-r from-indigo-300 to-violet-300 bg-clip-text text-transparent">
                starts here.
              </span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-7 text-slate-400">
              Create your account, discover relevant opportunities, and
              take the next step in your career with JobPortal.
            </p>

            <div className="mt-10 space-y-5">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
                  <CheckCircle size={20} className="text-indigo-300" />
                </div>
                <div>
                  <h3 className="font-semibold">Smart Job Matching</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Discover jobs relevant to your skills and profile.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
                  <Users size={20} className="text-indigo-300" />
                </div>
                <div>
                  <h3 className="font-semibold">Connect With Employers</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Find opportunities and connect with recruiters.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
                  <TrendingUp size={20} className="text-indigo-300" />
                </div>
                <div>
                  <h3 className="font-semibold">Grow Your Career</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Organize applications and move toward your goals.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="relative text-xs text-slate-500">
            © {new Date().getFullYear()} JobPortal. Built for your next step.
          </p>
        </section>

        {/* Registration form */}
        <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-12 xl:px-16">
          <div className="w-full max-w-md">

            <Link to="/" className="mb-8 inline-flex items-center gap-3 lg:hidden">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
                <Briefcase size={21} />
              </span>
              <span className="text-xl font-bold text-slate-900">
                JobPortal
              </span>
            </Link>

            <div className="mb-7">
              <span className="mb-4 inline-flex rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
                Get started for free
              </span>

              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Create your account
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Join JobPortal and take the next step in your career.
              </p>
            </div>

            {successMessage && (
              <div
                role="status"
                className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
              >
                {successMessage}
                <p className="mt-1 text-xs">
                  Redirecting you to the login page...
                </p>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Role selection */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  I want to register as
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        role: "candidate",
                      }))
                    }
                    aria-pressed={formData.role === "candidate"}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition ${
                      formData.role === "candidate"
                        ? "border-indigo-600 bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                        : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50/50"
                    }`}
                  >
                    <User size={18} />
                    Candidate
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        role: "recruiter",
                      }))
                    }
                    aria-pressed={formData.role === "recruiter"}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition ${
                      formData.role === "recruiter"
                        ? "border-indigo-600 bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                        : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50/50"
                    }`}
                  >
                    <Briefcase size={18} />
                    Recruiter
                  </button>
                </div>
              </div>

              {/* Name */}
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Full name
                </label>

                <div className="group relative">
                  <User
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-indigo-600"
                  />

                  <input
                    id="name"
                    type="text"
                    name="name"
                    autoComplete="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email address
                </label>

                <div className="group relative">
                  <Mail
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-indigo-600"
                  />

                  <input
                    id="email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>

                <div className="group relative">
                  <Lock
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-indigo-600"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a strong password"
                    required
                    minLength={8}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3.5 pl-11 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-indigo-600"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>

                <div className="mt-3">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${passwordStrength.color}`}
                      style={{ width: passwordStrength.width }}
                    />
                  </div>

                  <div className="mt-1.5 flex items-center justify-between">
                    <p className="text-xs text-slate-400">
                      Minimum 8 characters
                    </p>
                    {passwordStrength.label && (
                      <p
                        className={`text-xs font-semibold ${
                          passwordStrength.label === "Weak"
                            ? "text-red-600"
                            : passwordStrength.label === "Medium"
                              ? "text-amber-600"
                              : "text-emerald-600"
                        }`}
                      >
                        {passwordStrength.label}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Cloudflare Turnstile */}
              <div className="flex justify-center overflow-hidden">
                <Turnstile
                  siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY}
                  onSuccess={(token) => {
                    setTurnstileToken(token);
                    setErrorMessage("");
                  }}
                  onExpire={() => setTurnstileToken("")}
                  onError={() => {
                    setTurnstileToken("");
                    setErrorMessage(
                      "Human verification could not load. Please try again."
                    );
                  }}
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={!turnstileToken || loading || Boolean(successMessage)}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-600/25 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {loading
                  ? "Creating account..."
                  : !turnstileToken
                    ? "Complete Human Verification"
                    : "Create Account"}

                {!loading && turnstileToken && (
                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>
            </form>

            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs text-slate-400">ALREADY A MEMBER?</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <Link
              to="/login"
              className="flex w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50/50 hover:text-indigo-700"
            >
              Sign in to your account
            </Link>

            <p className="mt-7 text-center text-xs leading-5 text-slate-400">
              Keep your account credentials secure. Email verification may be
              required before you can sign in.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Register;
