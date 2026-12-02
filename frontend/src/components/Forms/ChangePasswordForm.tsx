import { Form, Formik } from 'formik'
import * as Yup from 'yup'
import { passwordConfirmationField, passwordField, requiredString } from '../../config/validation'
import { useFormSubmit } from '../../hooks/useFormSubmit'
import type { ChangePasswordFormValues } from '../../types/auth'
import FormMessage from '../Elements/FormMessage/FormMessage'
import InputField from '../Elements/InputField/InputField'
import FormActions from './FormActions'

interface ChangePasswordFormProps {
	onSubmit: (values: ChangePasswordFormValues) => Promise<void>
	onCancel: () => void
}

const INITIAL_VALUES: ChangePasswordFormValues = {
	currentPassword: '',
	password: '',
	passwordConfirmation: '',
}

const SCHEMA = Yup.object({
	currentPassword: requiredString(),
	password: passwordField(),
	passwordConfirmation: passwordConfirmationField(),
})

const ChangePasswordForm = ({ onSubmit, onCancel }: ChangePasswordFormProps) => {
	const { formMessage, handleSubmit } = useFormSubmit(onSubmit)

	return (
		<Formik initialValues={INITIAL_VALUES} validationSchema={SCHEMA} onSubmit={handleSubmit}>
			{({ isSubmitting }) => (
				<Form noValidate className="flex flex-col gap-4">
					<InputField
						type="password"
						name="currentPassword"
						label="Current password"
						placeholder="Current password"
						required
					/>
					<InputField
						type="password"
						name="password"
						label="New password"
						placeholder="New password"
						autoComplete="new-password"
						required
					/>
					<InputField
						type="password"
						name="passwordConfirmation"
						label="Confirm new password"
						placeholder="Confirm new password"
						autoComplete="new-password"
						required
					/>
					{formMessage && <FormMessage type={formMessage.type} message={formMessage.messages} />}
					<FormActions isSubmitting={isSubmitting} onCancel={onCancel} />
				</Form>
			)}
		</Formik>
	)
}

export default ChangePasswordForm
