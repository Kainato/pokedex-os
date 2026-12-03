import { useState } from "react";
import {
    clearAllLocalData,
    clearPrivacyConsent,
    LEGAL_DOCUMENT_VERSION,
    loadPrivacyConsent,
    savePrivacyConsent,
} from "../../../services/privacy";
import type { ConsentChoice } from "../../../types/privacy";

export function usePrivacyConsent() {
  const [privacyConsent, setPrivacyConsent] = useState(() =>
    loadPrivacyConsent(),
  );

  const handleConsent = (cookieChoice: ConsentChoice) => {
    const nextConsent = {
      acceptedTerms: true as const,
      termsVersion: LEGAL_DOCUMENT_VERSION,
      acceptedAt: new Date().toISOString(),
      cookieChoice,
      optionalAnalytics: cookieChoice === "all",
      optionalMarketing: false as const,
    };
    savePrivacyConsent(nextConsent);
    setPrivacyConsent(nextConsent);
  };

  const handleRevokeConsent = () => {
    clearPrivacyConsent();
    setPrivacyConsent(null);
  };

  const handleDeleteAllData = () => {
    clearAllLocalData();
    window.location.reload();
  };

  return {
    privacyConsent,
    handleConsent,
    handleRevokeConsent,
    handleDeleteAllData,
  };
}
