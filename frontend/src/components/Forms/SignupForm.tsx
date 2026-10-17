import { Form, Formik } from 'formik'
import { useState } from 'react'
import * as Yup from 'yup'
import { getApiErrorMessages } from '../../api/auth'
import type { SignupFormValues } from '../../types/auth'
import type { FormMessageTypes } from '../../types/formMessage'
import Button from '../Elements/Button/Button'
import GoogleButton from '../Elements/GoogleButton/GoogleButton'
import CheckboxField from '../Elements/CheckboxField/CheckboxField'
import FormMessage from '../Elements/FormMessage/FormMessage'
import InputField from '../Elements/InputField/InputField'
import LogoIcon from '../Elements/SVGElements/LogoIcon'
import Title from '../Title/Title'

interface SignupFormProps {
	onSubmit: (values: SignupFormValues) => Promise<void>
	toggleForm: () => void
	isShowTitle?: boolean
}

const SignupForm: React.FC<SignupFormProps> = ({
	onSubmit,
	toggleForm = () => {},
	isShowTitle = true,
}) => {
	const [formMessage, setFormMessage] = useState<FormMessageTypes | null>(null)
	const [isLoading, setIsLoading] = useState<boolean>(false)
	const initialValues: SignupFormValues = {
		firstName: '',
		lastName: '',
		email: '',
		password: '',
		passwordConfirmation: '',
		termsAndConditions: false,
	}

	const schema = Yup.object({
		firstName: Yup.string().required('This field is required'),
		lastName: Yup.string().required('This field is required'),
		email: Yup.string().email('Please enter a valid email').required('This field is required'),
		password: Yup.string()
			.min(8, 'Password must be at least 8 characters')
			.required('This field is required'),
		passwordConfirmation: Yup.string()
			.oneOf([Yup.ref('password')], 'Passwords do not match')
			.required('This field is required'),
		termsAndConditions: Yup.boolean()
			.oneOf([true], 'You must accept the terms and conditions')
			.required(),
	})

	const handleSubmit = async (values: SignupFormValues) => {
		setIsLoading(true)
		setFormMessage(null)

		try {
			await onSubmit(values)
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
					<div className="flex flex-col justify-center items-center mb-2">
						<LogoIcon classNames="mb-2 w-12" />
						<Title titleType="h3" classNames="text-center">
							Sign up
						</Title>
					</div>
					<p className="mb-8 text-text_secondary_color text-center">
						Please fill in this form to create an account
					</p>
				</>
			)}
			<Formik initialValues={initialValues} validationSchema={schema} onSubmit={handleSubmit}>
				{() => (
					<Form noValidate className="flex flex-col">
						<div className="flex justify-between items-start gap-4 mb-4">
							<InputField type="text" name="firstName" placeholder="First name" required />
							<InputField type="text" name="lastName" placeholder="Last name" required />
						</div>
						<InputField type="email" name="email" placeholder="Email" classNames="mb-4" required />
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
						<CheckboxField
							name="termsAndConditions"
							label="I accept terms and conditions"
							classNames="mb-4"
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
							Sign up
						</Button>
						<GoogleButton classNames="mb-8" />
						<p className="text-center">
							Already have an account?{' '}
							<Button buttonType="text" onClick={toggleForm} classNames="inline-flex">
								Log in
							</Button>
							.
						</p>
					</Form>
				)}
			</Formik>
		</div>
	)
}

export default SignupForm
