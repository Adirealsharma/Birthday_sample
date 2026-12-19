import { createRoot } from "react-dom/client";
import "@fontsource/fraunces/latin-600.css";
import "@fontsource/fraunces/latin-500-italic.css";
import "@fontsource/nunito/latin-700.css";
import "./styles/book.css";
import App from "./App";
import { birthdayConfig } from "./config/birthdayConfig";
for (const [key, value] of Object.entries(birthdayConfig.theme))
  document.documentElement.style.setProperty("--" + key, value);
createRoot(document.getElementById("root")!).render(<App />);
