import { GoogleOAuthProvider } from '@react-oauth/google'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

const queryClient = new QueryClient()
// Вход через Google пока не подключён к бэкенду, client id — заглушка из исходного проекта
const googleClientId = 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com'

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<GoogleOAuthProvider clientId={googleClientId}>
			<QueryClientProvider client={queryClient}>
				<App />
			</QueryClientProvider>
		</GoogleOAuthProvider>
	</StrictMode>,
)
