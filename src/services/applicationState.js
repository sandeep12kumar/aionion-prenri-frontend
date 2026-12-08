// self-nri: no login. Once the PAN is verified the server gives this browser
// the application's private key (x-app-key on every call, services/api.js);
// on another device the client asks for a "continue" link by email.
// Keys are prefixed self_.
const APP_KEY = "self_app_key";
const PAN_NUMBER_KEY = "self_pan_number";
const KRA_BRANCH_KEY = "self_kra_branch";
const PREFILL_EMAIL_KEY = "self_prefill_email";
const ACCOUNT_TYPE_KEY = "self_account_type";
const HAS_AADHAAR_KEY = "self_has_aadhaar";
const IPV_KEY = "self_ipv";

export function setAppKey(key) {
  if (key) localStorage.setItem(APP_KEY, key);
}

export function getAppKey() {
  return localStorage.getItem(APP_KEY) || "";
}

// There's no RM in self-service: the steps copied from rm-portal send this
// as the RM's email, so it's always empty (the server ignores it anyway).
export function getRmEmail() {
  return "";
}

// Mirrors tailwind.config.js's theme.colors.brand -- kept in sync manually
// since Tailwind config isn't importable into runtime browser code. Once an
// account type is chosen, every primary button/progress indicator/highlight
// switches from the neutral blue->pink gradient to a solid color matching
// that regime, via the --regime-color CSS custom property applied below.
const REGIME_COLORS = { NRE: "#0023FF", NRO: "#FE667C" };

// Sets --regime-color on the document root so any element styled with
// bg-[var(--regime-color)] picks up the current regime's solid brand color.
// Called automatically by setAccountType, and once on app mount (App.jsx)
// so a page refresh mid-flow re-applies it without needing a fresh choice.
export function applyRegimeTheme() {
  if (typeof document === "undefined") return;
  document.documentElement.style.setProperty("--regime-color", REGIME_COLORS[getAccountType()]);
}

// NRE or NRO, chosen on the Account type page right after RM login -- it
// sets the /nre or /nro URL prefix and which bank documents are asked for.
export function setAccountType(accountType) {
  localStorage.setItem(ACCOUNT_TYPE_KEY, accountType);
  applyRegimeTheme();
}

export function getAccountType() {
  return localStorage.getItem(ACCOUNT_TYPE_KEY) || "NRE";
}

// getAccountType() falls back to NRE for theming; this says whether the RM
// has actually picked one for the current application.
export function hasChosenAccountType() {
  return ["NRE", "NRO"].includes(localStorage.getItem(ACCOUNT_TYPE_KEY));
}

// URL prefix: the account type, then the PAN once it's verified --
// /nro/ABCDE1234F/esign (before the Identity step just /nro/...).
export function getRegimePath() {
  return getAccountType() === "NRE" ? "/nre" : "/nro";
}

export function getBasePath() {
  const pan = getPanNumber();
  return pan ? `${getRegimePath()}/${pan}` : getRegimePath();
}

// The RM's answer to "Do you have an Aadhaar card?" -- true means the
// client e-signs with Aadhaar in client-portal; false means the RM collects
// the client's signature at the end of the Scheme step. null = unanswered.
export function setHasAadhaar(hasAadhaar) {
  localStorage.setItem(HAS_AADHAAR_KEY, hasAadhaar ? "yes" : "no");
}

export function getHasAadhaar() {
  const value = localStorage.getItem(HAS_AADHAAR_KEY);
  return value === "yes" ? true : value === "no" ? false : null;
}

// The applicant's PAN is the key that links their data across all steps —
// there's no separate "application" record.
export function setPanNumber(panNumber) {
  localStorage.setItem(PAN_NUMBER_KEY, panNumber);
}

export function getPanNumber() {
  return localStorage.getItem(PAN_NUMBER_KEY);
}

export function setKraBranch(branch) {
  localStorage.setItem(KRA_BRANCH_KEY, branch);
}

export function getKraBranch() {
  return localStorage.getItem(KRA_BRANCH_KEY);
}

// Email from the client's DigiLocker account (Aadhaar clients), so the
// Personal profile can prefill it. Always writes (clearing when falsy) so a
// stale email from an earlier, unrelated PAN never bleeds into a fresh one.
export function setPrefillEmail(email) {
  // Emails are kept in UPPERCASE everywhere (the server stores them that way).
  if (email) localStorage.setItem(PREFILL_EMAIL_KEY, email.toUpperCase());
  else localStorage.removeItem(PREFILL_EMAIL_KEY);
}

export function getPrefillEmail() {
  return localStorage.getItem(PREFILL_EMAIL_KEY) || "";
}

// The video IPV: not part of the self-service flow (done later from the dashboard); kept for the IPV helpers.
// { token, id, status, skipped } -- token is the client's call token;
// skipped means the server's IPV switch is off.
export function getIpv() {
  try {
    return JSON.parse(localStorage.getItem(IPV_KEY) || "null");
  } catch {
    return null;
  }
}

export function setIpv(values) {
  localStorage.setItem(IPV_KEY, JSON.stringify({ ...(getIpv() || {}), ...values }));
}

// The Scheme step comes only after the video IPV.
export function isIpvDone() {
  const ipv = getIpv();
  return Boolean(ipv && (ipv.skipped || ipv.status === "completed"));
}

// Clears the application details kept in this browser (not the login).
export function clearApplication() {
  localStorage.removeItem(PAN_NUMBER_KEY);
  localStorage.removeItem(KRA_BRANCH_KEY);
  localStorage.removeItem(PREFILL_EMAIL_KEY);
  localStorage.removeItem(ACCOUNT_TYPE_KEY);
  localStorage.removeItem(HAS_AADHAAR_KEY);
  localStorage.removeItem(IPV_KEY);
  applyRegimeTheme();
}

// Forgets the application in this browser (a new application, or a key that
// stopped working).
export function clearSession() {
  clearApplication();
  localStorage.removeItem(APP_KEY);
}

// Opening an application (a "continue" link, or this browser's key): puts
// it back into this browser (GET /self/continue/:key) and says where to go.
//   details not done -> the details step matching current_step
//   details done     -> Review / Live photo / E-sign / Submit
const DETAIL_STEP_PATHS = {
  identity_contact: "/identity",
  digilocker: "/identity",
  bank_proofs: "/bank",
  address_proofs: "/address",
  personal_profile: "/profile",
  personal_nominee: "/profile",
  nominee_allocation: "/profile",
  scheme_link: "/signature",
  scheme: "/signature",
};
export function restoreApplication(state) {
  const app = state.application;
  clearApplication();
  setPanNumber(app.panNumber);
  setAccountType(app.accountType);
  if (app.hasAadhaar === true || app.hasAadhaar === false) setHasAadhaar(app.hasAadhaar);
  const base = getBasePath();
  if (app.status === "completed" || app.currentStep === "done") return `${base}/submit`;
  if (app.detailsDone) {
    if (app.currentStep === "review_sign") {
      if (!app.hasLivePhoto) return `${base}/photo`;
      if (app.hasAadhaar && app.esignStatus !== "completed") return `${base}/esign`;
      return `${base}/submit`;
    }
    return `${base}/review`;
  }
  if (app.hasAadhaar !== true && app.hasAadhaar !== false) return `${base}/aadhaar`;
  return `${base}${DETAIL_STEP_PATHS[app.currentStep] || "/identity"}`;
}
