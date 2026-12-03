import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./features/favorites/favorites.css";
import "./features/pokedex/pokedex.css";
import "./features/pokemon/pokemon.css";
import { SettingsProvider } from "./features/settings/context/SettingsContext";
import "./features/settings/settings.css";
import "./styles/base.css";
import "./styles/layout.css";
import "./styles/shared.css";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <SettingsProvider>
        <App />
      </SettingsProvider>
    </QueryClientProvider>
  </StrictMode>,
);
