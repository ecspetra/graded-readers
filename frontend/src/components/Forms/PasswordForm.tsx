import { Form, Formik } from 'formik'
import * as Yup from 'yup'
import { passwordConfirmationField, passwordField } from '../../config/validation'
import type { PasswordFormValues } from '../../types/auth'
import type { FormMessageTypes } from '../../types/formMessage'
import Button from '../Elements/Button/Button'
import FormMessage from '../Elements/FormMessage/FormMessage'
import InputField from '../Elements/InputField/InputField'

interface PasswordFormProps {
	formMessage: FormMessageTypes | null
	submitText: string
	onSubmit: (values: PasswordFormValues) => Promise<void>
}

const INITIAL_VALUES: PasswordFormValues = { password: '', passwordConfirmation: '' }

const SCHEMA = Yup.object({
	password: passwordField(),
	passwordConfirmation: passwordConfirmationField(),
})

const PasswordForm = ({ formMessage, submitText, onSubmit }: PasswordFormProps) => (
	<Formik initialValues={INITIAL_VALUES} validationSchema={SCHEMA} onSubmit={onSubmit}>
		{({ isSubmitting }) => (
			<Form noValidate className="flex flex-col gap-4">
				<InputField
					type="password"
					name="password"
					placeholder="Password"
					autoComplete="new-password"
					required
				/>
				<InputField
					type="password"
					name="passwordConfirmation"
					placeholder="Confirm Password"
					autoComplete="new-password"
					required
				/>
				{formMessage && <FormMessage type={formMessage.type} message={formMessage.messages} />}
				<Button
					variant="primary"
					className="w-full"
					type="submit"
					isLoading={isSubmitting}
					disabled={formMessage?.type === 'success'}
				>
					{submitText}
				</Button>
			</Form>
		)}
	</Formik>
)

export default PasswordForm
