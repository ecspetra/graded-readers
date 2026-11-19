import React, { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getApiErrorMessages } from '../api/auth'
import CustomAlert from '../components/Elements/FormMessage/FormMessage'
import LogoImage from '../components/Elements/SVGElements/LogoImage'
import PasswordForm from '../components/Forms/PasswordForm'
import Title from '../components/Title/Title'
import { ROUTES } from '../constants/routes'
import { useAuth } from '../hooks/useAuth'
import type { PasswordFormValues } from '../types/auth'
import type { FormMessageTypes } from '../types/formMessage'

const ResetPassword: React.FC = () => {
	const { resetPassword } = useAuth()

	const [isLoading, setIsLoading] = useState(false)
	const [formMessage, setFormMessage] = useState<FormMessageTypes | null>(null)
	const { key = '' } = useParams()
	const navigate = useNavigate()

	const isTokenValid = Boolean(key)

	const handleSubmit = async (values: PasswordFormValues) => {
		setIsLoading(true)
		setFormMessage(null)

		try {
			await resetPassword({ key, password: values.password })
			setFormMessage({
				type: 'success',
				messages: ['Password has been reset successfully. Redirecting to login...'],
			})
			setTimeout(() => navigate(ROUTES.AUTH), 3000)
		} catch (error) {
			setFormMessage({ type: 'error', messages: getApiErrorMessages(error) })
		} finally {
			setIsLoading(false)
		}
	}

	if (!isTokenValid) {
		return (
			<div className="mx-auto mt-12 max-w-md">
				<CustomAlert
					type="error"
					message={['This link is no longer valid, please request a new one']}
				/>
			</div>
		)
	}

	return (
		<div className="relative flex flex-col flex-1 justify-center items-center self-center w-full h-full min-h-full">
			<Link to={ROUTES.LIBRARY} className="z-10 mb-12">
				<LogoImage />
			</Link>
			<div className="p-6 w-full max-w-lg card">
				<Title titleType="h2" classNames="text-center !mb-1">
					Reset Password
				</Title>
				<p className="mb-8 text-gray-600 text-sm text-center">
					Enter your new password below to reset your account password
				</p>
				<PasswordForm
					isLoading={isLoading}
					formMessage={formMessage}
					okText="Reset Password"
					onSubmit={handleSubmit}
				/>
			</div>
		</div>
	)
}

export default ResetPassword
