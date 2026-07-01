import type { AuthProviderProps } from 'react-oidc-context'

export const cognitoAuthConfig: AuthProviderProps = {
  authority: import.meta.env.VITE_COGNITO_AUTHORITY,
  client_id: import.meta.env.VITE_COGNITO_CLIENT_ID,
  redirect_uri: import.meta.env.VITE_COGNITO_REDIRECT_URI,
  response_type: import.meta.env.VITE_COGNITO_RESPONSE_TYPE,
  scope: import.meta.env.VITE_COGNITO_SCOPE,
  // Cognito always issues a refresh_token alongside the Authorization Code Flow,
  // so the library renews silently via a background refresh_token grant request —
  // no hidden iframe needed (unlike providers without a refresh_token by default).
  automaticSilentRenew: true,
}

// Cognito Hosted UI does not implement a standard OIDC end_session_endpoint,
// so logout goes through Cognito's own `/logout` URL instead of the
// library's built-in signoutRedirect().
export function signOutToCognitoHostedUi(): void {
  const logoutUrl = new URL(`${import.meta.env.VITE_COGNITO_DOMAIN}/logout`)
  logoutUrl.searchParams.set('client_id', import.meta.env.VITE_COGNITO_CLIENT_ID)
  logoutUrl.searchParams.set('logout_uri', import.meta.env.VITE_COGNITO_LOGOUT_URI)
  window.location.href = logoutUrl.toString()
}
