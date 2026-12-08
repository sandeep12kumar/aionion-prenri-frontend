import { useNavigate } from "react-router-dom";
import OnboardingShell from "../../components/layout/OnboardingShell";
import ClientSignatureStep from "./ClientSignatureStep";
import api from "../../services/api";
import { getKraBranch, getBasePath, getPanNumber } from "../../services/applicationState";

// The last details step: every client gives a signature (Aadhaar holders also
// e-sign later). Continue finishes the details -- POST /self/:pan/finish-details
// checks everything is filled in and saves the plan (no plan screen; the
// Payment page shows it) -- and goes straight to Review, which shows the
// details (no separate "Done" summary).
export default function SchemeLinkStep() {
  const navigate = useNavigate();

  const finish = async () => {
    await api.post(`/self/${getPanNumber()}/finish-details`);
    navigate(`${getBasePath()}/review`);
  };

  return (
    <OnboardingShell currentStepId="scheme_link" kraBranch={getKraBranch()}>
      <ClientSignatureStep onNext={finish} onBack={() => navigate(`${getBasePath()}/profile?phase=nominees`)} />
    </OnboardingShell>
  );
}
