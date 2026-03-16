import React from "react";
import ReactDOM from "react-dom/client";
import { I18nextProvider } from "react-i18next";

import App from "./App";
import { LanguageProvider } from "./context/LanguageContext";
import "./index.css";
import i18n from "./i18n/config";

if (import.meta.env.DEV) {
  import("./dev/registerWowleinDevTools").then((mod) => mod.registerWowleinDevTools());
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <I18nextProvider i18n={i18n}>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </I18nextProvider>
  </React.StrictMode>,
);