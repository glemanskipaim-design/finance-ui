# finance-ui — Banco Sentry (front-end)

Interface de gestão financeira feita com **Angular 22** + **Angular Material**.
A API (Quarkus) está no repositório **finance-api**: ela precisa estar rodando em `http://localhost:8080`.

## Rodar no navegador (GitHub Codespaces)

[![Abrir no GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/glemanskipaim-design/finance-api?quickstart=1)

O Codespace fica no repositório **finance-api** e já baixa este front junto: banco, API e front sobem
sozinhos. Em 1 a 2 minutos, abra a aba **Ports** e clique na porta **4200 – Banco Sentry**.

## Telas

- **Login / Criar conta**
- **Início:** saldo geral e saldo de cada conta
- **Contas** e **Categorias:** lista ordenável; clicar abre o detalhe para editar ou excluir
- **Transações:** lançamento de receitas e despesas, com filtro por conta e por categoria
- **Transferência:** move um valor de uma conta para outra

## Como executar

**Pré-requisitos:** Node.js 20+ e a API rodando (veja o README do finance-api).

```bash
npm install
npm start            # abre em http://localhost:4200
```

Para gerar a versão de produção: `npm run build` (saída em `dist/finance-ui`).

## Como a autenticação funciona no front

- O token **não** fica no Angular nem no `localStorage`. A API grava o JWT num cookie **httpOnly**, e o
  navegador o envia sozinho em cada chamada.
- O `proxy.conf.json` encaminha `/api` para `http://localhost:8080`. Para o navegador, front e API ficam na
  mesma origem, então o cookie funciona sem CORS.
- `common/auth/auth.guard.ts` bloqueia as telas internas para quem não está logado (pergunta à API em `/api/auth/me`).
- `common/auth/auth.interceptor.ts` manda de volta ao login quando a API responde 401 (sessão expirada).

## Estrutura

```
src/app/
  common/                 reutilizáveis
    auth/                 serviço de login, guard e interceptor
    layout/               barra superior com o menu
    aviso.service.ts      mensagens (snackbar) de sucesso e erro
    material.ts           lista dos componentes do Material usados
  pages/                  uma pasta por funcionalidade
    <funcionalidade>/
      model/              interfaces (formato dos dados)
      services/           chamadas HTTP à API
      <funcionalidade>.ts/.html/.css   componente (signals + reactive forms)
```
