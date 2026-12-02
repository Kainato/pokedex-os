export type ConsentChoice = "all" | "essential";

export interface PrivacyConsent {
  acceptedTerms: true;
  termsVersion: string;
  acceptedAt: string;
  cookieChoice: ConsentChoice;
  optionalAnalytics: boolean;
  optionalMarketing: false;
}
