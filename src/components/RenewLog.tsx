import { useEffect, useState } from 'react'
import { useAuth } from 'react-oidc-context'

function timestamp(): string {
  return new Date().toLocaleTimeString()
}

export function RenewLog() {
  const auth = useAuth()
  const [entries, setEntries] = useState<string[]>([])

  useEffect(() => {
    const log = (message: string) =>
      setEntries((prev) => [`${timestamp()} — ${message}`, ...prev])

    const unsubscribeExpiring = auth.events.addAccessTokenExpiring(() =>
      log('access token expiring, requesting a new one via refresh_token'),
    )
    const unsubscribeExpired = auth.events.addAccessTokenExpired(() =>
      log('access token expired before renewal completed'),
    )
    const unsubscribeUserLoaded = auth.events.addUserLoaded(() =>
      log('new tokens loaded (silent renew succeeded)'),
    )
    const unsubscribeRenewError = auth.events.addSilentRenewError((error) =>
      log(`silent renew failed: ${error.message}`),
    )

    return () => {
      unsubscribeExpiring()
      unsubscribeExpired()
      unsubscribeUserLoaded()
      unsubscribeRenewError()
    }
  }, [auth.events])

  if (entries.length === 0) {
    return <p>No renew events yet — waiting for the access token to approach expiry.</p>
  }

  return (
    <ul>
      {entries.map((entry) => (
        <li key={entry}>{entry}</li>
      ))}
    </ul>
  )
}
