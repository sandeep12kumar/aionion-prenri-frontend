import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";
import { clearSession } from "./services/applicationState";

// A refresh (F5 / the reload button) starts over at "/": this browser forgets
// the application (it stays saved -- "Email me a link to continue" on the
// Identity step opens it again). Coming back from DigiLocker, Setu e-sign or
// the payment page is a normal page load, not a refresh, so it carries on.
const navigation = performance.getEntriesByType?.("navigation")?.[0];
const startOver = navigation?.type === "reload" && window.location.pathname !== "/";
if (startOver) {
  clearSession();
  window.location.replace("/");
} else ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
