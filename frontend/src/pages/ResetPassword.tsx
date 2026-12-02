import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getApiErrorMessages } from '../api/errors'
import FormMessage from '../components/Elements/FormMessage/FormMessage'
import LogoImage from '../components/Elements/SVGElements/LogoImage'
import PasswordForm from '../components/Forms/PasswordForm'
import Title from '../components/Title/Title'
import { ROUTES } from '../constants/routes'
import { useAuth } from '../hooks/useAuth'
import type { PasswordFormValues } from '../types/auth'
import type { FormMessageTypes } from '../types/formMessage'

const REDIRECT_DELAY_MS = 3000

const ResetPassword = () => {
	const { resetPassword } = useAuth()
	const { key = '' } = useParams()
	const navigate = useNavigate()
	const [formMessage, setFormMessage] = useState<FormMessageTypes | null>(null)
	const isSuccess = formMessage?.type === 'success'

	useEffect(() => {
		if (!isSuccess) return
		const timeout = setTimeout(() => void navigate(ROUTES.AUTH), REDIRECT_DELAY_MS)
		return () => clearTimeout(timeout)
	}, [isSuccess, navigate])

	const handleSubmit = async ({ password }: PasswordFormValues) => {
		setFormMessage(null)
		try {
			await resetPassword({ key, password })
			setFormMessage({
				type: 'success',
				messages: ['Password has been reset successfully. Redirecting to login...'],
			})
		} catch (error) {
			setFormMessage({ type: 'error', messages: getApiErrorMessages(error) })
		}
	}

	if (!key) {
		return (
			<div className="mx-auto mt-12 w-full max-w-md">
				<FormMessage
					type="error"
					message="This link is no longer valid, please request a new one"
				/>
			</div>
		)
	}

	return (
		<div className="relative flex flex-col flex-1 justify-center items-center self-center py-6 w-full">
			<Link to={ROUTES.LIBRARY} className="z-10 mb-8 sm:mb-12" aria-label="Graded Readers home">
				<LogoImage />
			</Link>
			<div className="p-5 sm:p-6 w-full max-w-lg card">
				<Title titleType="h2" as="h1" className="mb-1 text-center">
					Reset Password
				</Title>
				<p className="mb-8 text-ink-muted text-sm text-center">
					Enter your new password below to reset your account password
				</p>
				<PasswordForm
					formMessage={formMessage}
					submitText="Reset Password"
					onSubmit={handleSubmit}
				/>
			</div>
		</div>
	)
}

export default ResetPassword
