import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import logo from "../../assets/aionion-logo.png";
import Card from "../../components/ui/Card";
import api from "../../services/api";
import { clearSession, restoreApplication, setAppKey } from "../../services/applicationState";

// /continue/:key -- the emailed "continue my application" link. This browser
// takes over the application (its key), then goes to where it was left.
export default function ContinuePage() {
  const { key } = useParams();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    clearSession();
    setAppKey(key);
    api.get(`/self/continue/${key}`)
      .then(({ data }) => {
        if (!cancelled) navigate(restoreApplication(data), { replace: true });
      })
      .catch((err) => {
        if (cancelled) return;
        clearSession();
        setError(err.response?.data?.message || "We couldn't open this link. Please try again.");
      });
    return () => {
      cancelled = true;
    };
  }, [key, navigate]);

  return (
    <div className="app-bg flex min-h-screen items-center justify-center px-4 py-10">
      <Card className="w-full max-w-md p-8 text-center">
        <img src={logo} alt="Aionion Capital" className="mx-auto h-14" />
        {error ? (
          <>
            <p className="mt-6 text-sm text-slate-600">{error}</p>
            <Link to="/" className="mt-4 inline-block text-sm font-semibold text-brand-blue">Go to the start page</Link>
          </>
        ) : (
          <p className="mt-6 text-sm text-slate-500">Opening your application…</p>
        )}
      </Card>
    </div>
  );
}
