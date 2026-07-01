// JWT is base64url-encoded JSON, not encrypted — decoding needs no secret,
// only the signature (third segment, untouched here) is cryptographically protected.
export function decodeJwt(token: string): Record<string, unknown> {
  const [, payload] = token.split('.')
  const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
  const json = atob(base64)
  return JSON.parse(json)
}
