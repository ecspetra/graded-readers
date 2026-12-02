import { Form, Formik } from 'formik'
import * as Yup from 'yup'
import { emailField } from '../../config/validation'
import { useFormSubmit } from '../../hooks/useFormSubmit'
import Button from '../Elements/Button/Button'
import FormMessage from '../Elements/FormMessage/FormMessage'
import InputField from '../Elements/InputField/InputField'
import FormHeader from './FormHeader'

interface ForgotPasswordFormProps {
	onSubmit: (email: string) => Promise<void>
	backToLogin: () => void
	isShowTitle?: boolean
}

const SCHEMA = Yup.object({ email: emailField() })

const ForgotPasswordForm = ({
	onSubmit,
	backToLogin,
	isShowTitle = true,
}: ForgotPasswordFormProps) => {
	const { formMessage, handleSubmit } = useFormSubmit(
		({ email }: { email: string }) => onSubmit(email.trim()),
		{ successMessage: 'A password reset link has been sent to your email' },
	)

	return (
		<div className="w-full">
			{isShowTitle && (
				<FormHeader
					title="Forgot Password?"
					description="Provide your email to receive a password reset link"
				/>
			)}
			<Formik initialValues={{ email: '' }} validationSchema={SCHEMA} onSubmit={handleSubmit}>
				{({ isSubmitting }) => (
					<Form noValidate className="flex flex-col gap-4">
						<InputField type="email" name="email" placeholder="Email" label="Email" required />
						{formMessage && <FormMessage type={formMessage.type} message={formMessage.messages} />}
						<Button variant="primary" className="w-full" type="submit" isLoading={isSubmitting}>
							Reset Password
						</Button>
					</Form>
				)}
			</Formik>
			<Button variant="text" onClick={backToLogin} className="mx-auto mt-4">
				Back to Login
			</Button>
		</div>
	)
}

export default ForgotPasswordForm
