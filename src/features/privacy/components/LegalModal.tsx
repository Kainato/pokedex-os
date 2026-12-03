import { X } from "lucide-react";
import { useEffect } from "react";
import { LEGAL_DOCUMENT_VERSION } from "../../../services/privacy";

export type LegalDocument = "privacy" | "terms" | "licenses";

interface LegalModalProps {
  document: LegalDocument | null;
  onClose: () => void;
}

const titles: Record<LegalDocument, string> = {
  privacy: "Política de Privacidade",
  terms: "Termos de Uso",
  licenses: "Licenças e atribuições",
};

export function LegalModal({ document, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!document) return;
    const onKeyDown = (event: KeyboardEvent) =>
      event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [document, onClose]);

  if (!document) return null;

  return (
    <div className="legal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="legal-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="legal-modal__close"
          onClick={onClose}
          aria-label="Fechar"
        >
          <X size={20} />
        </button>
        <p className="legal-modal__eyebrow">
          PokédexOS • Versão {LEGAL_DOCUMENT_VERSION}
        </p>
        <h2 id="legal-modal-title">{titles[document]}</h2>

        {document === "privacy" && (
          <div className="legal-copy">
            <h3>Dados tratados</h3>
            <p>
              O app salva apenas preferências, favoritos e cache de conteúdo no
              seu navegador. Não há cadastro, perfil, pagamento ou envio de
              mensagens pelo aplicativo.
            </p>
            <h3>Finalidade e base</h3>
            <p>
              Esses dados locais mantêm suas escolhas e melhoram o desempenho. O
              registro de consentimento comprova sua decisão sobre termos e
              cookies opcionais.
            </p>
            <h3>Compartilhamento e terceiros</h3>
            <p>
              Consultas de catálogo são feitas à PokéAPI. Fontes podem ser
              carregadas do Google Fonts. Esses serviços recebem dados técnicos
              necessários à conexão, como endereço IP, segundo as próprias
              políticas.
            </p>
            <h3>Retenção e exclusão</h3>
            <p>
              Favoritos e preferências permanecem até você apagá-los ou limpar
              os dados do navegador. O cache expira em 7 dias. Você pode baixar
              ou excluir todos os dados locais em Configurações.
            </p>
            <h3>Seus direitos</h3>
            <p>
              Você pode confirmar, acessar, portar, corrigir ou excluir
              informações locais. Para outras solicitações, contate o mantenedor
              no canal publicado pelo repositório oficial.
            </p>
            <p>
              <a
                href="https://github.com/Kainato/pokedex-os/issues"
                target="_blank"
                rel="noreferrer"
              >
                Abrir um contato pelo repositório oficial
              </a>
              .
            </p>
            <h3>Crianças e adolescentes</h3>
            <p>
              O app não solicita dados pessoais de menores. Responsáveis devem
              orientar e supervisionar o uso por crianças.
            </p>
            <h3>Segurança e incidentes</h3>
            <p>
              Não mantenha dados sensíveis neste aplicativo. Se houver incidente
              com risco, o responsável observará a comunicação à ANPD e aos
              afetados quando cabível.
            </p>
          </div>
        )}

        {document === "terms" && (
          <div className="legal-copy">
            <h3>Natureza do serviço</h3>
            <p>
              PokédexOS é uma ferramenta informativa gratuita e não oficial para
              consultar dados públicos de Pokémon.
            </p>
            <h3>Uso responsável</h3>
            <p>
              Não use o serviço para atividades ilícitas, abuso automatizado,
              tentativa de violação ou interferência na disponibilidade de
              terceiros.
            </p>
            <h3>Informações e disponibilidade</h3>
            <p>
              Dados dependem da PokéAPI e podem apresentar indisponibilidade,
              atraso ou incorreção. Confirme informações críticas nas fontes
              oficiais.
            </p>
            <h3>Propriedade e marcas</h3>
            <p>
              Pokémon, personagens e artes pertencem aos respectivos titulares.
              O app não é afiliado à Nintendo, Game Freak ou The Pokémon
              Company.
            </p>
            <h3>Modificações</h3>
            <p>
              Os documentos podem ser atualizados. Alterações relevantes serão
              informadas antes de exigir novo aceite.
            </p>
          </div>
        )}

        {document === "licenses" && (
          <div className="legal-copy">
            <h3>Dados Pokémon</h3>
            <p>
              Conteúdo consultado na PokéAPI, serviço mantido por sua
              comunidade. Pokémon e artes são propriedades de seus respectivos
              titulares.
            </p>
            <h3>Software</h3>
            <p>
              React, Vite, TypeScript e Lucide são utilizados conforme as
              licenças de seus pacotes. Consulte o repositório e os arquivos de
              licença das dependências para os textos completos.
            </p>
            <h3>Fontes</h3>
            <p>
              Inter e JetBrains Mono são distribuídas sob a SIL Open Font
              License. O carregamento remoto pode ser substituído por arquivos
              locais para reduzir solicitações a terceiros.
            </p>
            <h3>Logotipos de terceiros</h3>
            <p>
              Marcas ou logotipos de clientes e parceiros somente devem ser
              exibidos após autorização. Atualmente, o app não apresenta esses
              materiais.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
