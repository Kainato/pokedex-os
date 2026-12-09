# PokédexOS

Pokédex web responsiva em português para explorar os 1.025 Pokémon da Pokédex Nacional. O projeto consulta a [PokéAPI](https://pokeapi.co/) e reúne busca, filtros, favoritos, detalhes, evoluções, golpes e exportação de imagens em uma interface otimizada para dispositivos móveis e desktop.

> Projeto independente e não oficial. Pokémon e seus elementos visuais pertencem aos respectivos titulares.

## Funcionalidades

- Busca por nome ou número da Pokédex Nacional.
- Filtro por tipo de Pokémon.
- Rolagem infinita com carregamento gradual.
- Detalhes com altura, peso, habilidades, atributos, cadeia evolutiva e golpes.
- Alternância entre versões normal e shiny.
- Favoritos salvos localmente no navegador.
- Exportação de cards individuais, arte oficial e poster de favoritos em PNG.
- Temas claro, escuro e automático.
- Cache local da PokéAPI com expiração de 7 dias.
- Textos em português com fallback para inglês quando necessário.
- Política de Privacidade, Termos de Uso, consentimento e informações de licença.
- Download e exclusão dos dados armazenados localmente.
- Interface acessível por teclado e adaptada a diferentes tamanhos de tela.

## Desempenho da lista

A inspeção estática identificou como causa estrutural mais provável da lentidão progressiva o crescimento sem limite dos cards no DOM: a rolagem infinita mantinha todas as páginas já carregadas montadas. A lista agora é virtualizada por linhas, preservando a rolagem infinita enquanto renderiza somente a região visível e algumas linhas próximas. Os sprites usam carregamento lazy e decodificação assíncrona, e o cache de respostas em memória é limitado a 100 entradas com política LRU. Não foi feita uma medição de heap em runtime; valide DOM Nodes e JS heap no DevTools durante uma sessão prolongada antes de considerar o critério de 15 minutos confirmado.

## Tecnologias

- [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite 6](https://vite.dev/)
- [TanStack Query](https://tanstack.com/query)
- [Lucide React](https://lucide.dev/)
- [PokéAPI v2](https://pokeapi.co/docs/v2)

## Pré-requisitos

- [Node.js](https://nodejs.org/) 18 ou superior
- npm

## Instalação

```bash
git clone https://github.com/Kainato/pokedex-os.git
cd pokedex-os
npm install
```

## Desenvolvimento

Inicie o servidor local com:

```bash
npm run dev
```

O Vite exibirá no terminal o endereço local para acessar a aplicação, normalmente `http://localhost:5173`.

## Build de produção

```bash
npm run build
```

Os arquivos otimizados serão gerados em `dist/`.

Para testar o build localmente:

```bash
npm run preview
```

## Scripts disponíveis

| Comando           | Descrição                                         |
| ----------------- | ------------------------------------------------- |
| `npm run dev`     | Inicia o servidor de desenvolvimento.             |
| `npm run build`   | Verifica o TypeScript e gera o build de produção. |
| `npm run preview` | Serve localmente o build gerado.                  |

## Estrutura do projeto

```text
src/
├── App.tsx              # Composição principal da aplicação
├── main.tsx             # Ponto de entrada do React
├── features/            # Funcionalidades organizadas por domínio
│   ├── pokedex/         # Lista, busca, filtros, cards e rolagem infinita
│   ├── pokemon/         # Detalhes, estatísticas, evoluções e golpes
│   ├── favorites/       # Favoritos e visualização da lista salva
│   ├── privacy/         # Consentimento, Política de Privacidade e Termos
│   └── settings/        # Configurações, tema e contexto de preferências
├── services/            # Dados e infraestrutura
│   ├── pokeapi/         # Cliente, DTOs, mapeadores e consultas à PokéAPI
│   ├── cache.ts         # Cache local com expiração de 7 dias
│   ├── storage.ts       # Acesso ao localStorage
│   ├── privacy.ts       # Consentimento e exclusão de dados
│   └── imageExport.ts   # Exportação de cards e posters em PNG
├── shared/              # Componentes e hooks reutilizados entre features
├── styles/              # Estilos base, layout e compartilhados
├── types/               # Tipos TypeScript do domínio e das configurações
└── utils/               # Formatadores, cores de tipo e transições de view
```

Cada feature agrupa seus próprios `components/`, `hooks/` e estilos. Código compartilhado entre features fica em `shared/` e a camada de dados fica isolada em `services/`.

## Dados e privacidade

A aplicação não possui backend próprio, cadastro ou envio de dados pessoais para um servidor próprio. As seguintes informações podem ficar no `localStorage` do navegador:

- Pokémon favoritos;
- preferências de tema e versão shiny;
- cache das respostas da PokéAPI;
- registro local do consentimento.

O usuário pode baixar ou excluir esses dados na área **Configurações**. O cache expira automaticamente após 7 dias e também pode ser removido manualmente.

As consultas de conteúdo são realizadas diretamente à PokéAPI. O aplicativo também carrega Inter e JetBrains Mono pelo Google Fonts. Consulte os documentos disponíveis dentro da própria aplicação para mais informações.

## API

O projeto usa endpoints públicos da PokéAPI v2, incluindo Pokémon, espécies, evoluções, habilidades e golpes. A quantidade de chamadas é reduzida por cache em memória e no `localStorage`.

Não é necessária nenhuma chave de API ou variável de ambiente para executar o projeto.

## Deploy

Qualquer serviço compatível com sites estáticos pode hospedar a pasta `dist/`, incluindo Vercel, Netlify, Cloudflare Pages e GitHub Pages.

Em provedores com integração direta ao Vite, use:

- **Comando de build:** `npm run build`
- **Diretório de saída:** `dist`

### GitHub Pages

O repositório já possui um workflow para publicar o aplicativo automaticamente a partir da branch `master`.

1. Acesse **Settings → Pages** no GitHub.
2. Em **Build and deployment**, selecione **GitHub Actions** como fonte.
3. Envie as alterações do projeto para a branch `master`.
4. Acompanhe a execução em **Actions → Deploy to GitHub Pages**.
5. Após a conclusão, acesse `https://kainato.github.io/pokedex-os/`.

Para publicar novamente sem um novo commit, use **Actions → Deploy to GitHub Pages → Run workflow**.

## Licenças e atribuições

- Os dados de Pokémon são fornecidos pela PokéAPI.
- Pokémon, personagens, logotipos e artes pertencem aos respectivos proprietários.
- React, Vite, TypeScript, Lucide e demais dependências seguem as licenças dos seus respectivos projetos.
- Inter e JetBrains Mono são distribuídas sob a SIL Open Font License.

As informações completas de atribuição também estão disponíveis na opção **Configurações → Licenças**.

## Contribuição

1. Faça um fork do repositório.
2. Crie uma branch para sua alteração.
3. Instale as dependências e valide o projeto com `npm run build`.
4. Envie um pull request descrevendo a mudança.

Para dúvidas ou sugestões, utilize as [issues do repositório](https://github.com/Kainato/pokedex-os/issues).
