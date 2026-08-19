# Autoconf Veículos

Frontend SPA do Desafio Técnico Autoconf — gestão de veículos: listagem com busca/filtros/ordenação/paginação, cadastro, edição, detalhes, exclusão, e upload de imagens com definição de capa.

**Stack:** Vue 3, TypeScript, Vite, Vue Router, Pinia, Axios, Vuetify.

## Requisitos

- Node.js + npm
- Backend rodando (`autoconf-vehicles-api`) — veja o README daquele projeto

## Instalação

```bash
npm install
cp .env.example .env
```

`.env.example` contém a única variável realmente usada pelo código:

```
VITE_API_BASE_URL=http://localhost:8000
```

## Backend esperado / autenticação

Este frontend consome a API Sanctum SPA em `http://localhost:8000` (padrão). A autenticação é **por cookie de sessão**, não por token — não há `localStorage`/`Authorization: Bearer` em nenhum lugar do código. Para isso funcionar, o backend precisa ter `SANCTUM_STATEFUL_DOMAINS`/`FRONTEND_URL`/CORS configurados para reconhecer a origem do Vite (`http://localhost:5173`); veja o README do backend. Sem essa configuração, login funciona por CSRF/CORS travados (419/CORS), não por um bug do frontend.

## Desenvolvimento

```bash
npm run dev
```

Aplicação em `http://localhost:5173`.

## Build

```bash
npm run build     # vue-tsc -b && vite build
npm run preview   # serve o build de produção localmente
```

## Qualidade

Não há linter (ESLint) nem suíte de testes (Vitest/Playwright/Cypress) configurados neste projeto — a única verificação automatizada é a checagem estrita de tipos (`vue-tsc -b`, com `strict`, `noUnusedLocals` e `noUnusedParameters` habilitados) como parte do `npm run build`. A cobertura de regras de negócio fica concentrada nos testes automatizados do backend.

## Telas principais

- **Login / Registro** — autenticação por sessão, redirecionamento preservado após login.
- **Listagem de veículos** — busca com debounce, filtros (placa/marca/modelo/cor/câmbio/combustível), ordenação múltipla com precedência visível, paginação.
- **Cadastro / Edição** — formulário único reaproveitado, validação client-side (placa em ambos os padrões — antigo e Mercosul —, chassi, valores monetários/km mascarados) + erros de campo vindos do backend (422).
- **Detalhes** — dados do veículo, galeria de imagens (upload múltiplo, definir capa, excluir imagem) e exclusão do veículo, ambas com confirmação em `v-dialog`.

## Estrutura (resumo)

```
src/
  api/            # cliente HTTP (Axios) e parsing de erro compartilhados
  components/     # layout global (header, sidebar, shell)
  features/
    auth/         # store Pinia, views de login/registro, tipos
    vehicles/     # api, components, composables, constants, types, views
  styles/         # tokens de design (--av-*) e reset global
  utils/          # formatadores e helpers
```

Cada `feature` segue o mesmo padrão interno (`api/`, `components/`, `composables/`, `types/`, `views/`), mantendo a lógica de domínio próxima da tela que a usa.

## Responsividade

Todas as telas foram validadas em desktop e em larguras móveis (~430px): grids de cards, filtros/ordenação em `v-dialog` responsivo, galeria de imagens com ações em barra abaixo da foto (sem sobreposição), e header com logo+título empilhados no mobile.
