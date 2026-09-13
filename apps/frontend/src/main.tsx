import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./app/App.js";

const rootElement = document.getElementById("root");

if (rootElement === null) {
  throw new Error('Missing "#root" element in index.html.');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
