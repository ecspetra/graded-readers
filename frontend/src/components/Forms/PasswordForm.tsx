import { Form, Formik } from 'formik'
import * as Yup from 'yup'
import type { PasswordFormValues } from '../../types/auth'
import type { FormMessageTypes } from '../../types/formMessage'
import Button from '../Elements/Button/Button'
import FormMessage from '../Elements/FormMessage/FormMessage'
import InputField from '../Elements/InputField/InputField'

interface PasswordFormProps {
	isLoading: boolean
	formMessage: FormMessageTypes | null
	okText: string
	onSubmit: (values: PasswordFormValues) => Promise<void>
}

const PasswordForm: React.FC<PasswordFormProps> = ({
	isLoading,
	formMessage,
	okText = 'Reset Password',
	onSubmit,
}) => {
	const initialValues: PasswordFormValues = {
		password: '',
		passwordConfirmation: '',
	}

	const schema = Yup.object({
		password: Yup.string()
			.min(8, 'Password must be at least 8 characters')
			.required('This field is required'),
		passwordConfirmation: Yup.string()
			.oneOf([Yup.ref('password')], 'Passwords do not match')
			.required('This field is required'),
	})

	return (
		<Formik initialValues={initialValues} validationSchema={schema} onSubmit={onSubmit}>
			{() => (
				<Form noValidate className="flex flex-col">
					<InputField
						type="password"
						name="password"
						placeholder="Password"
						classNames="mb-4"
						required
					/>
					<InputField
						type="password"
						name="passwordConfirmation"
						placeholder="Confirm Password"
						classNames="mb-4"
						required
					/>
					{formMessage && (
						<FormMessage type={formMessage.type} message={formMessage.messages} classNames="mb-4" />
					)}
					<Button buttonType="primary" classNames="w-full" htmlType="submit" isLoading={isLoading}>
						{okText}
					</Button>
				</Form>
			)}
		</Formik>
	)
}

export default PasswordForm
