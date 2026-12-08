import { Navigate, useParams } from "react-router-dom";
import { getHasAadhaar, getBasePath, getRegimePath, getPanNumber, hasChosenAccountType } from "../../services/applicationState";

// Wraps the details routes so a direct or bookmarked URL can't skip the
// steps that must come first (there's no login in self-service):
//   Account type (NRE/NRO) -> every /:regime/... route
//   Aadhaar answer         -> routes with requireAadhaar (it decides how the client signs)
export default function RequireLogin({ requireAadhaar = false, children }) {
  const { regime, pan } = useParams();
  // a PAN in the URL must be this browser's application
  if (pan && pan.toUpperCase() !== getPanNumber()) return <Navigate to="/" replace />;
  if (regime !== undefined && !hasChosenAccountType()) return <Navigate to="/account-type" replace />;
  // keep the URL's /nre or /nro in step with the chosen account type
  if (regime !== undefined && `/${regime}` !== getRegimePath()) return <Navigate to="/account-type" replace />;
  if (requireAadhaar && getHasAadhaar() === null) return <Navigate to={`${getBasePath()}/aadhaar`} replace />;
  return children;
}
