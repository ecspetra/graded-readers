import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { isPendingFlow } from '../../api/auth'
import { ROUTES } from '../../constants/routes'
import { useAuth } from '../../hooks/useAuth'
import type { AuthResponse, LoginFormValues, SignupFormValues } from '../../types/auth'
import ForgotPasswordForm from './ForgotPasswordForm'
import LoginForm from './LoginForm'
import SignupForm from './SignupForm'

interface AuthFormProps {
	isShowTitle?: boolean
}

const AuthForm: React.FC<AuthFormProps> = ({ isShowTitle = true }) => {
	const location = useLocation()
	const navigate = useNavigate()

	const { login, signup, forgotPassword } = useAuth()

	const isForgotPassword = location.pathname === ROUTES.FORGOT_PASSWORD
	const isLoginForm = location.pathname !== ROUTES.SIGNUP

	const handleAuthResponse = (response: AuthResponse, email: string) => {
		if (response.meta?.isAuthenticated) {
			navigate(ROUTES.LIBRARY)
		} else if (isPendingFlow(response, 'verify_email')) {
			navigate(ROUTES.VERIFY_EMAIL, { state: { email } })
		}
	}

	const handleLogin = async (loginData: LoginFormValues) => {
		const response = await login(loginData)
		handleAuthResponse(response, loginData.email)
	}

	const handleSignup = async ({ firstName, lastName, email, password }: SignupFormValues) => {
		const response = await signup({ firstName, lastName, email, password })
		handleAuthResponse(response, email)
	}

	const handleForgotPassword = async (email: string) => {
		await forgotPassword(email)
	}

	const toggleForm = () => navigate(isLoginForm ? ROUTES.SIGNUP : ROUTES.AUTH)

	return (
		<div className="flex flex-col items-center justify-center max-w-md w-full h-full">
			{isForgotPassword ? (
				<ForgotPasswordForm
					onSubmit={handleForgotPassword}
					backToLogin={() => navigate(ROUTES.AUTH)}
					isShowTitle={isShowTitle}
				/>
			) : isLoginForm ? (
				<LoginForm
					onSubmit={handleLogin}
					toggleForm={toggleForm}
					forgotPassword={() => navigate(ROUTES.FORGOT_PASSWORD)}
					isShowTitle={isShowTitle}
				/>
			) : (
				<SignupForm onSubmit={handleSignup} toggleForm={toggleForm} isShowTitle={isShowTitle} />
			)}
		</div>
	)
}

export default AuthForm
