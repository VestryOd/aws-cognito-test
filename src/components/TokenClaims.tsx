import { decodeJwt } from '../auth/decodeJwt'

function formatUnixTimestamp(seconds: unknown): string {
  if (typeof seconds !== 'number') return String(seconds)
  return new Date(seconds * 1000).toLocaleString()
}

interface TokenClaimsProps {
  idToken: string
}

export function TokenClaims({ idToken }: TokenClaimsProps) {
  const claims = decodeJwt(idToken)

  return (
    <table>
      <tbody>
        <tr>
          <td>email</td>
          <td>{String(claims.email)}</td>
        </tr>
        <tr>
          <td>sub</td>
          <td>{String(claims.sub)}</td>
        </tr>
        <tr>
          <td>token_use</td>
          <td>{String(claims.token_use)}</td>
        </tr>
        <tr>
          <td>iat (issued at)</td>
          <td>{formatUnixTimestamp(claims.iat)}</td>
        </tr>
        <tr>
          <td>exp (expires at)</td>
          <td>{formatUnixTimestamp(claims.exp)}</td>
        </tr>
      </tbody>
    </table>
  )
}
