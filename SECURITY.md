# Política de Segurança

## Relato responsável de vulnerabilidades

A segurança do PokédexOS e dos dados locais dos usuários é levada a sério. Se você encontrar uma vulnerabilidade, não abra uma issue pública.

Para relatos, abra um [aviso de segurança privado](https://github.com/Kainato/pokedex-os/security/advisories/new). Esse canal permite discutir a correção de forma reservada e acompanhar a publicação do aviso quando apropriado.

Inclua no relato, sempre que possível:

- descrição da vulnerabilidade e possível impacto;
- componente, arquivo ou URL afetado;
- passos detalhados para reproduzir o problema;
- versão, commit ou data testada;
- navegador e sistema operacional utilizados;
- evidências, como logs ou prova de conceito, sem dados sensíveis;
- possível correção ou mitigação, caso conhecida.

Não acesse, modifique ou exclua dados de terceiros durante a validação. Interrompa testes que possam afetar disponibilidade ou privacidade e descreva a descoberta pelo canal privado.

## Escopo

Esta política cobre:

- código-fonte e dependências do PokédexOS;
- build distribuído pelo repositório;
- tratamento de favoritos, preferências, consentimento e cache local;
- configuração de segurança das integrações usadas pelo projeto.

Fora do escopo estão:

- disponibilidade ou vulnerabilidades da PokéAPI, Google Fonts ou outros serviços de terceiros;
- problemas que exijam acesso físico ao dispositivo ou uma extensão maliciosa já instalada;
- relatos apenas de versões sem suporte ou não reproduzíveis;
- engenharia social, spam e negação de serviço sem impacto técnico demonstrável.

## Processo de atendimento

Após receber um relato, a manutenção procurará:

1. confirmar o recebimento;
2. avaliar impacto, exploração e prioridade;
3. reproduzir a vulnerabilidade de forma segura;
4. preparar e validar uma correção;
5. coordenar a publicação da correção e do aviso de segurança.

Os prazos podem variar conforme a gravidade e a disponibilidade dos mantenedores. Evite divulgar publicamente detalhes ou explorar a vulnerabilidade antes que a correção esteja disponível.

## Versões suportadas

| Versão                         | Suportada |
| ------------------------------ | --------- |
| Branch `master`                | Sim       |
| Última versão publicada        | Sim       |
| Versões antigas sem manutenção | Não       |

## Divulgação pública

Depois da correção, o aviso poderá identificar versões afetadas, impacto, gravidade e providências recomendadas. Créditos serão atribuídos ao pesquisador quando houver autorização.
