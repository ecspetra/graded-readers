import { useLocation, useNavigate } from 'react-router-dom'
import { isPendingFlow } from '../../api/auth'
import { ROUTES } from '../../constants/routes'
import { useAuth } from '../../hooks/useAuth'
import type { AuthResponse, LoginFormValues, SignupFormValues } from '../../types/auth'
import ForgotPasswordForm from './ForgotPasswordForm'
import LoginForm from './LoginForm'
import SignupForm from './SignupForm'

export type AuthResult = 'authenticated' | 'verify_email'

interface AuthFormProps {
	isShowTitle?: boolean
	onSuccess?: (result: AuthResult) => void
}

const AuthForm = ({ isShowTitle = true, onSuccess }: AuthFormProps) => {
	const { pathname } = useLocation()
	const navigate = useNavigate()
	const { login, signup, forgotPassword } = useAuth()

	const isForgotPassword = pathname === ROUTES.FORGOT_PASSWORD
	const isSignup = pathname === ROUTES.SIGNUP
	const handleAuthResponse = (response: AuthResponse, email: string) => {
		if (response.meta?.isAuthenticated) {
			if (onSuccess) onSuccess('authenticated')
			else void navigate(ROUTES.LIBRARY)
		} else if (isPendingFlow(response, 'verify_email')) {
			onSuccess?.('verify_email')
			void navigate(ROUTES.VERIFY_EMAIL, { state: { email } })
		}
	}

	const handleLogin = async (values: LoginFormValues) => {
		handleAuthResponse(await login(values), values.email)
	}

	const handleSignup = async ({ firstName, lastName, email, password }: SignupFormValues) => {
		handleAuthResponse(await signup({ firstName, lastName, email, password }), email)
	}

	const handleForgotPassword = async (email: string) => {
		await forgotPassword(email)
	}

	const goTo = (route: string) => () => void navigate(route)

	return (
		<div className="flex flex-col justify-center items-center w-full max-w-md">
			{isForgotPassword ? (
				<ForgotPasswordForm
					onSubmit={handleForgotPassword}
					backToLogin={goTo(ROUTES.AUTH)}
					isShowTitle={isShowTitle}
				/>
			) : isSignup ? (
				<SignupForm
					onSubmit={handleSignup}
					toggleForm={goTo(ROUTES.AUTH)}
					isShowTitle={isShowTitle}
				/>
			) : (
				<LoginForm
					onSubmit={handleLogin}
					toggleForm={goTo(ROUTES.SIGNUP)}
					forgotPassword={goTo(ROUTES.FORGOT_PASSWORD)}
					isShowTitle={isShowTitle}
				/>
			)}
		</div>
	)
}

export default AuthForm
