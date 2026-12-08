import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { clearSession, getAppKey, restoreApplication } from "../../services/applicationState";

// "/" -- no start page: an application open in this browser continues where
// it was left; otherwise a new one starts at Account type. (On another
// device, the Identity step offers to email a "continue" link for a PAN that
// already has an application.)
export default function EntryPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const key = getAppKey();
    if (!key) {
      navigate("/account-type", { replace: true });
      return;
    }
    api.get(`/self/continue/${key}`)
      .then(({ data }) => navigate(restoreApplication(data), { replace: true }))
      .catch(() => {
        clearSession();
        navigate("/account-type", { replace: true });
      });
  }, [navigate]);

  return <div className="app-bg min-h-screen" />;
}
