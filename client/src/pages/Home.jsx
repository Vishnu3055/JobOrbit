
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  FileSearch,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  ClipboardCheck,
  Target,
  Search,
  CheckCircle2,
  Sun,
  Moon,
} from "lucide-react";

const features = [
  {
    icon: FileSearch,
    title: "Smart Resume Analysis",
    description:
      "Understand your resume better and identify opportunities to improve your professional profile.",
  },
  {
    icon: Sparkles,
    title: "AI Job Recommendations",
    description:
      "Discover relevant opportunities based on your skills, resume, and career interests.",
  },
  {
    icon: ClipboardCheck,
    title: "Application Tracking",
    description:
      "Keep track of your job applications and follow your progress from one dashboard.",
  },
  {
    icon: Target,
    title: "Resume–Job Matching",
    description:
      "Explore how closely your resume aligns with a job description before applying.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create your account",
    description:
      "Register securely and set up your candidate profile.",
  },
  {
    number: "02",
    title: "Build your profile",
    description:
      "Upload your resume and highlight your professional skills.",
  },
  {
    number: "03",
    title: "Discover opportunities",
    description:
      "Explore relevant jobs and manage your applications in one place.",
  },
];

function getInitialTheme() {
  try {
    return localStorage.getItem("jobportal-theme") === "dark"
      ? "dark"
      : "light";
  } catch {
    return "light";
  }
}

function Home() {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle(
      "dark",
      theme === "dark"
    );
    document.documentElement.style.colorScheme = theme;

    try {
      localStorage.setItem("jobportal-theme", theme);
    } catch {
      // Theme remains active for the current session.
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) =>
      currentTheme === "dark" ? "light" : "dark"
    );
  };

  const mutedText = "text-slate-600 dark:text-slate-300";
  const card =
    "border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900";
  const sectionBackground =
    "bg-slate-50/70 dark:bg-slate-900/60";

  return (
    <div
      className="min-h-screen overflow-hidden bg-white text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100"
      data-theme={theme}
    >
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur transition-colors dark:border-slate-800 dark:bg-slate-950/95">
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <Link to="/" className="flex shrink-0 items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
              <BriefcaseBusiness size={22} />
            </div>
            <div>
              <span className="block text-xl font-extrabold tracking-tight">
                Job<span className="text-blue-600">Orbit</span>
              </span>
              <span className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
                Find. Apply. Grow.
              </span>
            </div>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <a
              href="#features"
              className={`text-sm font-medium transition hover:text-blue-600 ${mutedText}`}
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className={`text-sm font-medium transition hover:text-blue-600 ${mutedText}`}
            >
              How it works
            </a>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              title={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-yellow-300 dark:hover:bg-slate-800"
            >
              {theme === "dark" ? (
                <Sun size={19} />
              ) : (
                <Moon size={19} />
              )}
            </button>

            <Link
              to="/login"
              className="rounded-lg px-2 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 sm:px-4"
            >
              Log in
            </Link>

            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700 sm:px-4"
            >
              Get started
              <ArrowRight size={16} />
            </Link>
          </div>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="relative isolate">
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-blue-50 via-white to-white dark:from-blue-950/40 dark:via-slate-950 dark:to-slate-950" />
          <div className="absolute right-0 top-0 -z-10 h-80 w-80 rounded-full bg-blue-200/30 blur-3xl dark:bg-blue-600/10" />

          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 md:py-28 lg:grid-cols-2">
            <div>
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-medium text-blue-700 shadow-sm dark:border-blue-900 dark:bg-slate-900 dark:text-blue-300">
                <Sparkles size={16} />
                A smarter way to navigate your career
              </div>

              <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                Your next opportunity starts{" "}
                <span className="text-blue-600">with JobOrbit.</span>
              </h1>

              <p className={`mt-6 max-w-xl text-base leading-8 sm:text-lg ${mutedText}`}>
                Discover opportunities, understand your resume, and manage
                your job search journey through one organized platform built
                to help you move forward.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
                >
                  Start your journey
                  <ArrowRight size={18} />
                </Link>

                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3.5 font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Sign in to JobOrbit
                </Link>
              </div>

              <div className={`mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm ${mutedText}`}>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-emerald-600" />
                  Secure account access
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-emerald-600" />
                  Organized job search
                </span>
              </div>
            </div>

            {/* Dashboard-inspired visual */}
            <div className="relative mx-auto w-full max-w-xl">
              <div className="absolute -inset-5 -z-10 rounded-[2rem] bg-blue-200/40 blur-2xl dark:bg-blue-600/10" />

              <div className={`rounded-3xl p-5 shadow-2xl shadow-slate-900/10 transition-colors sm:p-7 ${card}`}>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      Your career workspace
                    </p>
                    <h2 className="mt-1 text-xl font-bold">
                      Move forward with confidence
                    </h2>
                  </div>
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300">
                    <TrendingUp size={25} />
                  </div>
                </div>

                <div className={`mt-7 rounded-2xl p-4 sm:p-5 ${sectionBackground}`}>
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200">
                      <Search size={21} />
                    </div>
                    <div>
                      <p className="font-semibold">Find your next role</p>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Explore opportunities that fit your goals
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-950">
                    <Search size={18} className="shrink-0 text-slate-400" />
                    <span className="text-sm text-slate-400">
                      Skills, roles, or career interests
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div className={`rounded-2xl p-4 ${card}`}>
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-300">
                      <FileSearch size={20} />
                    </div>
                    <p className="font-semibold">Resume insights</p>
                    <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                      Review your profile
                    </p>
                  </div>

                  <div className={`rounded-2xl p-4 ${card}`}>
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
                      <ShieldCheck size={20} />
                    </div>
                    <p className="font-semibold">Track progress</p>
                    <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                      Stay organized
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4 dark:border-blue-900 dark:bg-blue-950/40">
                  <Sparkles size={20} className="shrink-0 text-blue-600 dark:text-blue-300" />
                  <p className="text-sm leading-6 text-slate-700 dark:text-slate-200">
                    One workspace to help organize your next career move.
                  </p>
                </div>
              </div>

              <div className={`absolute -bottom-5 -left-3 hidden items-center gap-3 rounded-2xl p-4 shadow-xl sm:flex ${card}`}>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
                  <CheckCircle2 size={22} />
                </div>
                <div>
                  <p className="text-sm font-bold">Your next step</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Start with your profile
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className={`border-y border-slate-100 py-20 transition-colors dark:border-slate-800 sm:py-24 ${sectionBackground}`}
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-600">
                Built for your journey
              </p>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Everything to organize your job search
              </h2>
              <p className={`mt-4 leading-7 ${mutedText}`}>
                Bring your profile, job discovery, and application journey
                together in one convenient workspace.
              </p>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <article
                    key={feature.title}
                    className={`rounded-2xl p-6 transition duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-900/5 ${card}`}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300">
                      <Icon size={23} />
                    </div>

                    <h3 className="mt-5 text-lg font-bold">
                      {feature.title}
                    </h3>

                    <p className={`mt-3 text-sm leading-7 ${mutedText}`}>
                      {feature.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-600">
                Simple by design
              </p>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Get started in three steps
              </h2>
              <p className={`mt-4 leading-7 ${mutedText}`}>
                Create your account and bring more structure to your job
                search.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {steps.map((step) => (
                <article
                  key={step.number}
                  className={`rounded-2xl p-7 transition-colors ${card}`}
                >
                  <p className="text-4xl font-extrabold text-blue-100 dark:text-blue-900">
                    {step.number}
                  </p>
                  <h3 className="mt-4 text-xl font-bold">{step.title}</h3>
                  <p className={`mt-3 leading-7 ${mutedText}`}>
                    {step.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Call to action */}
        <section className="px-5 pb-20 sm:px-8 sm:pb-24">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-slate-950 px-6 py-14 text-center text-white sm:px-12 sm:py-16">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/20 text-blue-300">
              <BriefcaseBusiness size={28} />
            </div>

            <h2 className="mx-auto mt-6 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
              Your next chapter starts with one step.
            </h2>

            <p className="mx-auto mt-4 max-w-xl leading-7 text-slate-300">
              Build your profile, explore opportunities, and keep your job
              search moving forward with JobOrbit.
            </p>

            <Link
              to="/register"
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-500 px-6 py-3.5 font-semibold text-white transition hover:bg-blue-400"
            >
              Create your account
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white transition-colors dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 text-sm text-slate-500 dark:text-slate-400 sm:px-8 md:flex-row md:items-center md:justify-between">
          <Link to="/" className="font-bold text-slate-800 dark:text-slate-100">
            Job<span className="text-blue-600">Orbit</span>
          </Link>

          <p>Find. Apply. Grow. Your journey, organized.</p>

          <p>© {new Date().getFullYear()} JobOrbit</p>
        </div>
      </footer>
    </div>
  );
}

export default Home;
