import { createContext, useContext, type ReactNode } from "react";
import { useTheme } from "../hooks/useTheme";

type SettingsContextValue = ReturnType<typeof useTheme>;

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const value = useTheme();
  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (!context)
    throw new Error("useSettings deve ser usado dentro de SettingsProvider");
  return context;
}
