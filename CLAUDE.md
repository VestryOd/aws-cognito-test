# Cognito Hosted UI Demo — pet-project

Минимальный ознакомительный проект на один вечер: AWS Cognito User Pool + Hosted UI +
React/Vite приложение через `react-oidc-context`. Цель — практический контакт с Cognito
для собеседований, не продакшен.

Стек: React 18 + TypeScript + Vite, `react-oidc-context`, AWS Cognito (User Pool +
Hosted UI, без Identity Pool и Lambda triggers).

## План и прогресс

- [x] **Шаг 1.** User Pool создан через quick setup wizard.
  - User pool name: `User pool - izvizp`
  - App client name: `Cognito-test-app-1`, type: SPA (public, no secret)
  - Sign-in identifiers: Email
  - Self-registration: enabled
  - Required attributes: email
  - MFA: none, password policy: Cognito defaults
- [x] **Шаг 2.** App Client + Cognito domain — выполнено автоматически в рамках quick
      setup wizard (Hosted UI domain был сгенерирован автоматически вместе с пулом).
- [x] **Шаг 3.** Hosted UI callback/logout URL настроены на `http://localhost:5173`
      (указаны при создании App Client в quick setup).
- [x] **Шаг 4.** Vite + React + TS проект, `react-oidc-context`, кнопки Login/Logout.
      Полный flow пройден руками: редирект на Hosted UI, регистрация нового юзера,
      verification code с почты, логин, редирект назад, token exchange (виден POST на
      /oauth2/token с code + code_verifier), токены осели в sessionStorage.
- [x] **Шаг 5.** Защищённая страница: id_token распарсен вручную (`src/auth/decodeJwt.ts`,
      `src/components/TokenClaims.tsx`), claims (email, sub, token_use, iat, exp) выведены
      на экран. Дополнительно раскодирован id_token руками через DevTools console.
- [ ] **Шаг 6.** Истёкший access token → automatic silent renew через refresh_token.
      В процессе реализации (решили не пропускать).

## Cognito config (значения — в .env, не в этом файле)

Поля из Quick setup guide консоли: `authority`, `client_id`, `redirect_uri`,
`response_type`, `scope`, плюс `cognitoDomain` для logout (`signOutRedirect`).
Все значения — не секретные (public client, без client secret), но всё равно держим
их в `.env` (не в коде), сам `.env` — в `.gitignore`.

## Финальный мини-отчёт

### Что реально сделано

- Создан AWS Cognito User Pool (email sign-in, self-registration, default password
  policy, без MFA) через quick setup wizard консоли.
- Создан App Client типа SPA (public, без client secret), Hosted UI domain сгенерирован
  автоматически, callback/logout URL настроены на `http://localhost:5173`.
- Поднято React + TS + Vite приложение, подключён `react-oidc-context`.
- Пройден полный живой flow руками: Login → редирект на Hosted UI → регистрация нового
  юзера → email verification code → логин → редирект назад → виден реальный POST на
  `/oauth2/token` с `code` + `code_verifier` → токены осели в `sessionStorage`.
- Написан ручной декодер JWT (`decodeJwt.ts`, без библиотек) — claims (`email`, `sub`,
  `token_use`, `iat`, `exp`) выведены на защищённой странице.
- Logout через кастомный Cognito `/logout` endpoint (не через стандартный OIDC
  `signoutRedirect`, т.к. Hosted UI не реализует стандартный `end_session_endpoint`).

### Шпаргалка на одну страницу

**User Pool vs Identity Pool** — User Pool хранит пользователей и выдаёт JWT-токены
(id/access/refresh) после логина. Identity Pool не хранит пользователей, а обменивает
токен от User Pool (или другого IdP) на временные AWS credentials для прямого доступа к
AWS-ресурсам (S3, DynamoDB) из клиента. Мы Identity Pool не трогали.

**App Client и почему без client secret** — App Client — "регистрация" конкретного
приложения в User Pool. Public client (SPA/mobile) не может хранить секрет — весь код
исполняется на устройстве пользователя. Вместо статического `client_secret` — **PKCE**:
одноразовые `code_verifier`/`code_challenge` на каждый логин, доказывающие, что обмен
`code` на токены делает тот же клиент, что инициировал flow.

**Hosted UI** — готовая страница логина/регистрации на домене
`*.auth.<region>.amazoncognito.com`, хостится AWS. Существует, чтобы не писать свою
форму логина и backend-код сверки паролей — пользователь вводит пароль на домене
Cognito, приложение его не видит.

**id / access / refresh token**
- `id_token` — JWT, claims о личности (email, sub), `aud` = client_id, для своего
  приложения ("кто залогинен"). Не для API.
- `access_token` — тоже JWT в Cognito, содержит `scope`, для `Authorization: Bearer` на
  свой API.
- `refresh_token` — opaque-строка, не JWT, долгоживущая, только для получения новой
  пары id/access без повторного логина.

**Где хранят токены в проде и почему не localStorage/sessionStorage** —
localStorage/sessionStorage доступны любому JS на странице (XSS = полный доступ к
токенам). В проде — httpOnly cookie через backend-for-frontend (BFF) паттерн: браузер
не видит сырые токены. У нас — sessionStorage (дефолт `react-oidc-context`), осознанный
компромисс для one-evening демо, не для прода.

### Контрольные вопросы с ответами

1. **Зачем нужен Identity Pool, если User Pool уже выдаёт токены?** — Identity Pool
   даёт временные AWS credentials для прямого вызова AWS SDK (S3, DynamoDB) — авторизация
   к AWS-ресурсам, а не аутентификация пользователя.
2. **Почему password hashing — забота Cognito?** — User Pool — managed сервис, сам
   хранит и хэширует пароли; приложение не видит сырой пароль.
3. **Почему PKCE нужен именно для SPA/mobile?** — Traditional web app — confidential
   client с backend, может хранить `client_secret`. SPA/mobile — public client, секрет
   спрятать негде, вместо него — динамический одноразовый PKCE.
4. **Почему нельзя слать id_token как Bearer на свой API?** — id_token для клиента, не
   содержит `scope`, `aud` = client_id, а не API. Путаница ролей authentication vs
   authorization.
5. **exp/iat — секунды или миллисекунды?** — Секунды (unix timestamp), для JS `Date`
   умножать на 1000.
6. **Что защищает JWT-подпись и как?** — RS256 (асимметричная) подпись над
   header+payload приватным ключом Cognito, проверяется публичным ключом (JWKS
   endpoint). Не шифрование payload — отдельная криптографическая печать, любое
   изменение payload ломает совпадение.
7. **Как работает refresh на практике?** — `automaticSilentRenew` в `oidc-client-ts`
   при наличии `refresh_token` шлёт фоновый POST `grant_type=refresh_token` на
   `/oauth2/token`, получает новую пару токенов без участия юзера и без iframe (Cognito
   всегда выдаёт refresh_token для Authorization Code Flow). Реализация — см. Шаг 6 выше.

### Честная граница — что НЕ обещать на интервью

- **Identity Pools** — не создавали, не трогали temporary AWS credentials.
- **Lambda triggers** (pre-signup, post-confirmation и т.д.) — не использовали.
- **SAML/enterprise IdP federation** — не настраивали, только встроенный Cognito user
  directory.
- **Production-grade refresh strategy** — BFF-паттерн, httpOnly cookies — не
  реализовывали (только `automaticSilentRenew` в браузере, см. Шаг 6).
- **MFA, кастомные password policies, Cognito custom domain** — не настраивали,
  оставили дефолты.
