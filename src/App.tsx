import { useAuth } from 'react-oidc-context'
import { signOutToCognitoHostedUi } from './auth/cognitoConfig'
import { TokenClaims } from './components/TokenClaims'
import { RenewLog } from './components/RenewLog'

function App() {
  const auth = useAuth()

  if (auth.isLoading) {
    return <p>Loading...</p>
  }

  if (auth.error) {
    return <p>Authentication error: {auth.error.message}</p>
  }

  if (!auth.isAuthenticated) {
    return <button onClick={() => auth.signinRedirect()}>Login</button>
  }

  return (
    <div>
      <p>Signed in as {auth.user?.profile.email}</p>
      {auth.user?.id_token && <TokenClaims idToken={auth.user.id_token} />}
      <h3>Silent renew log</h3>
      <RenewLog />
      <button onClick={signOutToCognitoHostedUi}>Logout</button>
    </div>
  )
}

export default App
