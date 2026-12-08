// The client-portal steps (Review, Payment, Live photo, E-sign, Submit) read
// the same application as the details steps in self-nri -- there's no emailed
// client link here: the client is already in their application.
import {
  getPanNumber as panNumber,
  getAccountType as accountType,
  getBasePath as basePath,
  getHasAadhaar as hasAadhaar,
  applyRegimeTheme as applyTheme,
  clearSession as clear,
} from "../../services/applicationState";

export const getPanNumber = () => panNumber();
export const getAccountType = () => accountType();
export const getBasePath = () => basePath();
// true -> the client e-signs with Aadhaar; false -> wet signature (uploaded in the Scheme step)
export const getHasAadhaar = () => hasAadhaar() === true;
export const applyRegimeTheme = () => applyTheme();
export const isLoggedIn = () => Boolean(panNumber());
export const getLinkToken = () => null;
export const clearSession = () => clear();
