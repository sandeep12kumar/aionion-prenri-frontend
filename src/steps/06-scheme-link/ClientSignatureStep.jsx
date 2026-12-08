import { useEffect, useState } from "react";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import StepFooter from "../../components/layout/StepFooter";
import UploadDropzone from "../../components/ui/UploadDropzone";
import { viewStoredDocument } from "../../services/viewDocument";
import api from "../../services/api";
import { getPanNumber, getHasAadhaar } from "../../services/applicationState";

// The client's physical signature specimen -- it makes the wet signature PDF;
// Aadhaar holders also e-sign later. Continue finishes the details (onNext:
// POST /self/:pan/finish-details) and goes on to Review.
export default function ClientSignatureStep({ onNext, onBack }) {
  const panNumber = getPanNumber();

  const [hasSignature, setHasSignature] = useState(false);
  const [signatureFile, setSignatureFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!panNumber) return;
    api.get(`/documents/${panNumber}`).then(({ data }) => {
      setHasSignature(data.documents.some((d) => d.document_type === "signature"));
    });
  }, [panNumber]);

  const handleFileChange = async (e) => {
    const selected = e.target.files?.[0];
    if (!selected || !panNumber) return;

    setSignatureFile(selected);
    setError("");
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selected);
      formData.append("panNumber", panNumber);
      formData.append("documentType", "signature");
      await api.post("/documents/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setHasSignature(true);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save signature.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!hasSignature) {
      setError("Please upload your signature before continuing.");
      return;
    }
    setSaving(true);
    try {
      await onNext();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to continue right now. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="p-5 sm:p-8">
      <div>
        <p className="text-xs font-semibold tracking-wide text-pink-500">SIGNATURE REQUIRED</p>
        <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">Your signature</h2>
        <p className="mt-1 text-sm text-slate-500">
          {getHasAadhaar()
            ? "Sign on a white paper and upload a clear photo or scan of it. You'll also e-sign with Aadhaar after payment and live photo."
            : "Without Aadhaar you can't e-sign, so your signature is taken from here: sign on a white paper and upload a clear photo or scan of it."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div className="rounded-xl border border-pink-200 bg-pink-50/50 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="mb-1 text-xs font-semibold tracking-wide text-pink-500">REQUIRED DOCUMENT</p>
              <p className="text-sm font-semibold text-slate-800">Physical signature specimen</p>
            </div>
            <Badge tone={hasSignature ? "green" : "grey"}>{hasSignature ? "Signature saved" : "Not added"}</Badge>
          </div>

          <UploadDropzone
            title="Choose a Signature"
            subtitle="JPG, JPEG or PNG up to 5 MB"
            fileName={signatureFile?.name}
            uploading={uploading}
            disabled={uploading}
            onChange={handleFileChange}
            onView={hasSignature && !uploading ? () => viewStoredDocument(panNumber, "signature") : undefined}
          />
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <StepFooter onBack={onBack} submitLabel="Continue" loading={uploading || saving} />
      </form>
    </Card>
  );
}
