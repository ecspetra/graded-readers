import { Form, Formik } from 'formik'
import * as Yup from 'yup'
import {
	emailField,
	passwordConfirmationField,
	passwordField,
	requiredString,
} from '../../config/validation'
import { useFormSubmit } from '../../hooks/useFormSubmit'
import type { SignupFormValues } from '../../types/auth'
import Button from '../Elements/Button/Button'
import CheckboxField from '../Elements/CheckboxField/CheckboxField'
import FormMessage from '../Elements/FormMessage/FormMessage'
import InputField from '../Elements/InputField/InputField'
import FormHeader from './FormHeader'

interface SignupFormProps {
	onSubmit: (values: SignupFormValues) => Promise<void>
	toggleForm: () => void
	isShowTitle?: boolean
}

const INITIAL_VALUES: SignupFormValues = {
	firstName: '',
	lastName: '',
	email: '',
	password: '',
	passwordConfirmation: '',
	termsAndConditions: false,
}

const SCHEMA = Yup.object({
	firstName: requiredString(),
	lastName: requiredString(),
	email: emailField(),
	password: passwordField(),
	passwordConfirmation: passwordConfirmationField(),
	termsAndConditions: Yup.boolean().oneOf([true], 'You must accept the terms and conditions'),
})

const SignupForm = ({ onSubmit, toggleForm, isShowTitle = true }: SignupFormProps) => {
	const { formMessage, handleSubmit } = useFormSubmit((values: SignupFormValues) =>
		onSubmit({ ...values, ...SCHEMA.cast(values) }),
	)

	return (
		<div className="w-full">
			{isShowTitle && (
				<FormHeader title="Sign up" description="Please fill in this form to create an account" />
			)}
			<Formik initialValues={INITIAL_VALUES} validationSchema={SCHEMA} onSubmit={handleSubmit}>
				{({ isSubmitting }) => (
					<Form noValidate className="flex flex-col gap-4">
						<div className="flex sm:flex-row flex-col gap-4">
							<InputField type="text" name="firstName" placeholder="First name" required />
							<InputField type="text" name="lastName" placeholder="Last name" required />
						</div>
						<InputField type="email" name="email" placeholder="Email" required />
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
						<CheckboxField name="termsAndConditions" label="I accept terms and conditions" />
						{formMessage && <FormMessage type={formMessage.type} message={formMessage.messages} />}
						<Button variant="primary" className="w-full" type="submit" isLoading={isSubmitting}>
							Sign up
						</Button>
						<p className="mt-4 text-center">
							Already have an account?{' '}
							<Button variant="text" onClick={toggleForm} className="inline-flex">
								Log in
							</Button>
						</p>
					</Form>
				)}
			</Formik>
		</div>
	)
}

export default SignupForm
