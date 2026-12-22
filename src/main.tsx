import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import "./index.css";
import App from "./App";
import { loadState } from "./lib/store";
import { requestPersistence } from "./lib/storage";
import { preventInputZoom } from "./lib/viewport";

preventInputZoom();
registerSW({ immediate: true });

loadState().finally(() => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  // Ask once at launch; browsers grant it silently for installed / engaged sites.
  void requestPersistence();
});
