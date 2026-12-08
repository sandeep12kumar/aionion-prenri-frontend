import api from "./api";

// Opens an uploaded document (as stored on the server) in a new browser tab.
// Fetched with the client's login (the server needs it), then shown from a
// local copy. The tab is opened first so the browser doesn't block it.
export async function viewStoredDocument(panNumber, documentType) {
  const tab = window.open("", "_blank");
  try {
    const { data } = await api.get(`/documents/${panNumber}/${documentType}/file`, { params: { t: Date.now() }, responseType: "blob" });
    const url = URL.createObjectURL(data);
    if (tab) tab.location.href = url;
    else window.open(url, "_blank", "noopener");
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch {
    if (tab) tab.close();
    window.alert("This document couldn't be opened. Please try again.");
  }
}

// Opens a file picked in the browser but not uploaded yet (e.g. the PAN card,
// which is uploaded only once the PAN is verified).
export function viewLocalFile(file) {
  const url = URL.createObjectURL(file);
  window.open(url, "_blank", "noopener");
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
