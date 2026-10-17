import { Form, Formik } from 'formik'
import { useState } from 'react'
import * as Yup from 'yup'
import { getApiErrorMessages } from '../../api/auth'
import type { FormMessageTypes } from '../../types/formMessage'
import Button from '../Elements/Button/Button'
import FormMessage from '../Elements/FormMessage/FormMessage'
import InputField from '../Elements/InputField/InputField'
import Title from '../Title/Title'

interface ForgotPasswordFormProps {
	onSubmit: (email: string) => Promise<void>
	backToLogin: () => void
	isShowTitle?: boolean
}

const ForgotPasswordForm: React.FC<ForgotPasswordFormProps> = ({
	onSubmit,
	backToLogin,
	isShowTitle = true,
}) => {
	const [isLoading, setIsLoading] = useState(false)
	const [formMessage, setFormMessage] = useState<FormMessageTypes | null>(null)

	const initialValues = { email: '' }

	const schema = Yup.object().shape({
		email: Yup.string().email('Please enter a valid email').required('This field is required'),
	})

	const handleSubmit = async (values: { email: string }) => {
		setIsLoading(true)
		setFormMessage(null)

		try {
			await onSubmit(values.email)
			setFormMessage({
				type: 'success',
				messages: ['A password reset link has been sent to your email'],
			})
		} catch (error) {
			setFormMessage({ type: 'error', messages: getApiErrorMessages(error) })
		} finally {
			setIsLoading(false)
		}
	}

	return (
		<div className="w-full">
			{isShowTitle && (
				<>
					<Title titleType="h1" classNames="text-center !mb-1">
						Forgot Password?
					</Title>
					<p className="mb-5 text-text_secondary_color text-center">
						Provide your email to receive a password reset link
					</p>
				</>
			)}
			<Formik initialValues={initialValues} validationSchema={schema} onSubmit={handleSubmit}>
				{() => (
					<Form noValidate className="flex flex-col">
						<InputField
							type="email"
							name="email"
							placeholder="Email"
							label="Email"
							classNames="mb-4"
							required
						/>
						{formMessage && (
							<FormMessage
								type={formMessage.type}
								message={formMessage.messages}
								classNames="mb-4"
							/>
						)}
						<Button
							buttonType="primary"
							classNames="w-full mb-4"
							htmlType="submit"
							isLoading={isLoading}
						>
							Reset Password
						</Button>
					</Form>
				)}
			</Formik>
			<Button buttonType="text" onClick={backToLogin} classNames="mx-auto">
				Back to Login
			</Button>
		</div>
	)
}

export default ForgotPasswordForm
