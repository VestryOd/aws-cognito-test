# Cognito Hosted UI Demo

Minimal React + TypeScript app demonstrating the OIDC Authorization Code Flow with PKCE
against an AWS Cognito User Pool. Built as a one-evening hands-on exercise, not a
production template.

## What this demonstrates

- Cognito User Pool as an OAuth 2.0 / OIDC provider, with its Hosted UI for sign-up/sign-in
- Authorization Code Flow with PKCE for a public (secret-less) SPA client
- Login/logout round trip via `react-oidc-context`
- Manual decoding of a raw `id_token` JWT (no library) to inspect its claims

## Stack

- React 18 + TypeScript + Vite
- [`react-oidc-context`](https://github.com/authts/react-oidc-context) as a thin OIDC
  client (chosen over `aws-amplify` to keep the OAuth/OIDC flow visible rather than
  hidden behind a higher-level SDK)
- AWS Cognito User Pool + Hosted UI (no Identity Pool, no Lambda triggers)

## Running locally

1. Copy `.env.example` to `.env` and fill in the values from your own Cognito User Pool
   / App Client (App integration tab in the AWS console):
   ```
   cp .env.example .env
   ```
2. Install dependencies and start the dev server:
   ```
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173` and click Login — you'll be redirected to the Cognito
   Hosted UI to sign up or sign in.

## Out of scope

This is intentionally minimal. Not covered: Identity Pools (AWS credential vending),
Lambda triggers, SAML/enterprise IdP federation, or a production-grade token refresh
strategy (e.g. `automaticSilentRenew`, BFF pattern, httpOnly cookie storage).
