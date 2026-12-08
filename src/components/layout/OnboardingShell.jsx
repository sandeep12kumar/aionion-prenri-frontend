import { useParams } from "react-router-dom";
import logo from "../../assets/aionion-logo.png";
import { STEPS, progressPercent, stepIndex } from "../../steps/stepsConfig";
import { LockIcon } from "../ui/icons";

// Every step page: header, then the progress band -- the current step's name
// (where "Open your NRI account" was) and its progress -- the page, and a
// small footer. No sidebar or step list: each page's Back button goes back.
// The logo bar, the step band and the page share one width, so their edges line up.
const CONTAINER = "mx-auto max-w-5xl px-4 sm:px-6";

// eslint-disable-next-line no-unused-vars
export default function OnboardingShell({ currentStepId, kraBranch, children }) {
  const { regime } = useParams();
  const accountType = regime?.toUpperCase();
  const percent = progressPercent(currentStepId);
  const currentIndex = Math.max(stepIndex(currentStepId), 0);
  const current = STEPS[currentIndex];

  return (
    <div className="app-bg flex min-h-screen flex-col">
      <div className="brand-strip" />
      <header className="sticky top-0 z-30 border-b border-slate-200/60 bg-white/80 backdrop-blur-md">
        <div className={`${CONTAINER} flex items-center justify-between py-3`}>
          <img src={logo} alt="Aionion Capital" className="h-9 lg:h-11" />
          <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[var(--regime-soft)] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--regime-color)] sm:text-[11px] sm:tracking-[0.14em]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--regime-color)]" />
            {/* very narrow phones: "NRI account · NRO" */}
            <span><span className="hidden min-[400px]:inline">Open your </span>NRI account{accountType === "NRE" || accountType === "NRO" ? ` · ${accountType}` : ""}</span>
          </span>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-slate-200/60 bg-white/60 pb-4 pt-4 backdrop-blur-sm lg:pb-5 lg:pt-5">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[var(--regime-color)] opacity-[0.07] blur-3xl" />
        <div className={`relative ${CONTAINER}`}>
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-400">
                Step {currentIndex + 1} of {STEPS.length}
              </p>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 lg:text-[1.75rem]">{current?.title}</h1>
              <p className="mt-0.5 text-sm text-slate-500">{current?.subtitle}</p>
            </div>
            <p className="shrink-0 pb-1 text-2xl font-extrabold leading-none text-[var(--regime-color)] lg:text-3xl">{percent}%</p>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200/70">
            <div
              className="h-full rounded-full shadow-[0_0_12px_var(--regime-color)] transition-all duration-500"
              style={{
                width: `${percent}%`,
                backgroundImage: "linear-gradient(90deg, color-mix(in srgb, var(--regime-color) 70%, white), var(--regime-color))",
              }}
            />
          </div>

        </div>
      </section>

      <main className={`${CONTAINER} w-full flex-1 py-5 sm:py-6 lg:py-8`}>{children}</main>

      <footer className="px-4 pb-6 text-center text-xs text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <LockIcon className="h-3.5 w-3.5" aria-hidden="true" />
          Secure &amp; encrypted · Aionion Capital — Research | Trust | Forever
        </span>
      </footer>
    </div>
  );
}
