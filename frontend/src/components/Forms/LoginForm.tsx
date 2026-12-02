import { Form, Formik } from 'formik'
import * as Yup from 'yup'
import { emailField, requiredString } from '../../config/validation'
import { useFormSubmit } from '../../hooks/useFormSubmit'
import type { LoginFormValues } from '../../types/auth'
import Button from '../Elements/Button/Button'
import FormMessage from '../Elements/FormMessage/FormMessage'
import InputField from '../Elements/InputField/InputField'
import FormHeader from './FormHeader'

interface LoginFormProps {
	onSubmit: (values: LoginFormValues) => Promise<void>
	toggleForm: () => void
	forgotPassword: () => void
	isShowTitle?: boolean
}

const INITIAL_VALUES: LoginFormValues = { email: '', password: '' }

const SCHEMA = Yup.object({
	email: emailField(),
	password: requiredString(),
})

const LoginForm = ({
	onSubmit,
	toggleForm,
	forgotPassword,
	isShowTitle = true,
}: LoginFormProps) => {
	const { formMessage, handleSubmit } = useFormSubmit((values: LoginFormValues) =>
		onSubmit({ ...values, email: values.email.trim() }),
	)

	return (
		<div className="w-full">
			{isShowTitle && <FormHeader title="Log in to your account" />}
			<Formik initialValues={INITIAL_VALUES} validationSchema={SCHEMA} onSubmit={handleSubmit}>
				{({ isSubmitting }) => (
					<Form noValidate className="flex flex-col gap-4">
						<InputField type="email" name="email" placeholder="Email" label="Email" required />
						<InputField
							type="password"
							name="password"
							placeholder="Password"
							label="Password"
							required
						/>
						<Button variant="text" onClick={forgotPassword} className="self-end">
							Forgot password?
						</Button>
						{formMessage && <FormMessage type={formMessage.type} message={formMessage.messages} />}
						<Button variant="primary" className="w-full" type="submit" isLoading={isSubmitting}>
							Log in
						</Button>
						<p className="mt-4 text-center">
							Don’t have an account?{' '}
							<Button variant="text" onClick={toggleForm} className="inline-flex">
								Sign up
							</Button>
						</p>
					</Form>
				)}
			</Formik>
		</div>
	)
}

export default LoginForm
