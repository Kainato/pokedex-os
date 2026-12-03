import { Cookie, ShieldCheck } from "lucide-react";
import { useState } from "react";
import type { ConsentChoice } from "../../../types/privacy";
import type { LegalDocument } from "./LegalModal";

interface ConsentBannerProps {
  onSubmit: (choice: ConsentChoice) => void;
  onOpenLegal: (document: LegalDocument) => void;
}

export function ConsentBanner({ onSubmit, onOpenLegal }: ConsentBannerProps) {
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [analyticsAccepted, setAnalyticsAccepted] = useState(false);

  return (
    <aside className="consent-banner" aria-labelledby="consent-title">
      <div className="consent-banner__icon">
        <ShieldCheck size={22} />
      </div>
      <div className="consent-banner__body">
        <h2 id="consent-title">Sua privacidade importa</h2>
        <p>
          Usamos armazenamento local estritamente necessário para favoritos,
          tema e cache. Cookies opcionais não estão ativos neste aplicativo.
        </p>
        <div className="consent-docs">
          Leia a{" "}
          <button type="button" onClick={() => onOpenLegal("privacy")}>
            Política de Privacidade
          </button>{" "}
          e os{" "}
          <button type="button" onClick={() => onOpenLegal("terms")}>
            Termos de Uso
          </button>
          .
        </div>
        <label className="consent-check">
          <input
            type="checkbox"
            checked={termsAccepted}
            onChange={(event) => setTermsAccepted(event.target.checked)}
          />
          <span>
            Li e aceito os documentos acima. Este aceite será registrado com
            data e versão.
          </span>
        </label>
        <label className="consent-check">
          <input
            type="checkbox"
            checked={analyticsAccepted}
            onChange={(event) => setAnalyticsAccepted(event.target.checked)}
          />
          <span>
            Autorizar análise opcional futura (marketing continua desativado).
          </span>
        </label>
        <div className="consent-banner__actions">
          <button
            type="button"
            className="btn btn--secondary"
            disabled={!termsAccepted}
            onClick={() => onSubmit("essential")}
          >
            Aceitar apenas necessários
          </button>
          <button
            type="button"
            className="btn btn--primary"
            disabled={!termsAccepted}
            onClick={() => onSubmit(analyticsAccepted ? "all" : "essential")}
          >
            <Cookie size={16} />{" "}
            {analyticsAccepted ? "Salvar escolhas" : "Aceitar e continuar"}
          </button>
        </div>
      </div>
    </aside>
  );
}
