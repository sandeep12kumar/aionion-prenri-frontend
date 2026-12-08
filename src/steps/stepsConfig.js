import { getBasePath, getAccountType, getHasAadhaar } from "../services/applicationState";

// The whole self-service journey (no login, no video IPV -- that's done later
// from the dashboard): the details (the steps an RM fills in rm-portal), then
// Review, Payment, Live photo and E-sign (client-portal's steps, in client/).
export const STEPS = [
  {
    // The first step; lives at /account-type (no /nre or /nro
    // prefix yet, since this is where the regime gets chosen).
    id: "account_type",
    path: "/account-type",
    absolute: true,
    title: "Account type",
    subtitle: "NRE or NRO",
  },
  {
    id: "aadhaar",
    path: "/aadhaar",
    title: "Aadhaar check",
    subtitle: "Decides how you sign",
  },
  {
    id: "identity_contact",
    path: "/identity",
    title: "Identity",
    subtitle: "PAN, Income Tax and DigiLocker",
  },
  {
    id: "bank_proofs",
    path: "/bank",
    title: "Bank & proofs",
    // Getter so the sidebar reflects the currently chosen NRE/NRO on every render.
    get subtitle() {
      return `${getAccountType()} bank and PIS proofs`;
    },
  },
  {
    id: "address_proofs",
    path: "/address",
    title: "Address proofs",
    subtitle: "Indian and foreign address proofs",
  },
  {
    id: "personal_nominee",
    path: "/profile",
    title: "Personal & Nominee",
    subtitle: "Profile, tax and nominee details",
  },
  {
    id: "scheme_link",
    path: "/signature",
    title: "Signature",
    subtitle: "Your signature",
  },
  // client-portal's steps (client/steps)
  { id: "review", path: "/review", title: "Review", subtitle: "Check your details" },
  { id: "payment", path: "/payment", title: "Payment", subtitle: "Pay for your chosen plan" },
  { id: "photo", path: "/photo", title: "Live photo", subtitle: "Quick selfie liveness check" },
  {
    id: "esign",
    get path() {
      return getHasAadhaar() === true ? "/esign" : "/submit";
    },
    title: "E-sign & submit",
    subtitle: "Sign and submit",
  },
];

export function stepIndex(stepId) {
  return STEPS.findIndex((step) => step.id === stepId);
}

export function progressPercent(stepId) {
  const index = stepIndex(stepId);
  if (index === -1) return 0;
  return Math.round(((index + 1) / STEPS.length) * 100);
}

// Every step's path is relative (e.g. "/bank") -- this prefixes it with
// /nre or /nro so the URL always reflects the applicant's chosen regime.
export function stepPath(step) {
  return step.absolute ? step.path : `${getBasePath()}${step.path}`;
}
