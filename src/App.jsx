import { useEffect } from "react";
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import RequireLogin from "./components/layout/RequireLogin";
import { applyRegimeTheme, getPanNumber } from "./services/applicationState";
import EntryPage from "./steps/00-start/EntryPage";
import ContinuePage from "./steps/00-start/ContinuePage";
import IpvCallPage from "./ipv/IpvCallPage";
import AccountTypeStep from "./steps/00-account-type/AccountTypeStep";
import AadhaarStep from "./steps/00-aadhaar/AadhaarStep";
import IdentityStep from "./steps/01-identity-kra/IdentityStep";
import BankProofsStep from "./steps/04-bank-proofs/BankProofsStep";
import AddressProofsStep from "./steps/05-address-proofs/AddressProofsStep";
import PersonalNomineeStep from "./steps/03-personal-profile/PersonalNomineeStep";
import SchemeLinkStep from "./steps/06-scheme-link/SchemeLinkStep";
import ReviewStep from "./client/steps/01-review/ReviewStep";
import PaymentStep from "./client/steps/06-scheme-payment/PaymentStep";
import PaymentCompleteStep from "./client/steps/06-scheme-payment/PaymentCompleteStep";
import PaymentFailedStep from "./client/steps/06-scheme-payment/PaymentFailedStep";
import LivePhotoStep from "./client/steps/07-live-photo/LivePhotoStep";
import EsignStep from "./client/steps/08-esign/EsignStep";
import SubmitStep from "./client/steps/09-submit/SubmitStep";

// The second half (client-portal's steps) needs the application in this
// browser. A component, so the check runs on every visit.
function RequireApplication({ children }) {
  const { pan } = useParams();
  if (!getPanNumber() || (pan && pan.toUpperCase() !== getPanNumber())) return <Navigate to="/" replace />;
  return children;
}

// self-nri: the client opens their NRI account themselves -- no RM, no login.
//   Account type -> Aadhaar check -> Identity -> Bank & proofs -> Address
//   proofs -> Personal & Nominee (email verified there) -> Signature ->
//   Review -> Payment -> Live photo -> E-sign / Submit.
// No video IPV here: it's done later, from the dashboard (the IPV team's call
// page /ipv-call/:token stays for that).
// URLs: /nro/<PAN>/<step> once the PAN is verified (/:regime/:pan?/...).
// A refresh starts over at / (main.jsx).
// The application's key (from the PAN verification, or an emailed
// /continue/:key link) opens it -- middleware/selfAuth.js on the server.
// The details steps are rm-portal's (steps/), the rest client-portal's
// (client/steps/). /ipv-call/:token is the page our IPV team member opens
// from the emailed call link.
export default function App() {
  useEffect(() => {
    applyRegimeTheme();
  }, []);

  return (
    <Routes>
      <Route path="/" element={<EntryPage />} />
      <Route path="/continue/:key" element={<ContinuePage />} />
      <Route path="/ipv-call/:token" element={<IpvCallPage />} />
      <Route path="/account-type" element={<RequireLogin><AccountTypeStep /></RequireLogin>} />
      <Route path="/:regime/:pan?/aadhaar" element={<RequireLogin><AadhaarStep /></RequireLogin>} />
      <Route path="/:regime/:pan?/identity" element={<RequireLogin requireAadhaar><IdentityStep /></RequireLogin>} />
      <Route path="/:regime/:pan?/bank" element={<RequireLogin requireAadhaar><BankProofsStep /></RequireLogin>} />
      <Route path="/:regime/:pan?/address" element={<RequireLogin requireAadhaar><AddressProofsStep /></RequireLogin>} />
      <Route path="/:regime/:pan?/profile" element={<RequireLogin requireAadhaar><PersonalNomineeStep /></RequireLogin>} />
      <Route path="/:regime/:pan?/signature" element={<RequireLogin requireAadhaar><SchemeLinkStep /></RequireLogin>} />
      {/* old link: the Plan screen is gone */}
      <Route path="/:regime/:pan?/scheme" element={<RequireLogin requireAadhaar><SchemeLinkStep /></RequireLogin>} />
      <Route path="/:regime/:pan?/review" element={<RequireApplication><ReviewStep /></RequireApplication>} />
      <Route path="/:regime/:pan?/payment" element={<RequireApplication><PaymentStep /></RequireApplication>} />
      <Route path="/:regime/:pan?/payment-complete" element={<RequireApplication><PaymentCompleteStep /></RequireApplication>} />
      <Route path="/:regime/:pan?/payment-failed" element={<RequireApplication><PaymentFailedStep /></RequireApplication>} />
      <Route path="/:regime/:pan?/photo" element={<RequireApplication><LivePhotoStep /></RequireApplication>} />
      <Route path="/:regime/:pan?/esign" element={<RequireApplication><EsignStep /></RequireApplication>} />
      <Route path="/:regime/:pan?/submit" element={<RequireApplication><SubmitStep /></RequireApplication>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
