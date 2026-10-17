import { useState } from 'react'
import { getApiErrorMessages } from '../../api/auth'
import type { LoginFormValues } from '../../types/auth'
import type { FormMessageTypes } from '../../types/formMessage'
import Button from '../Elements/Button/Button'
import GoogleButton from '../Elements/GoogleButton/GoogleButton'
import InputField from '../Elements/InputField/InputField'
import Title from '../Title/Title'

import { Form, Formik } from 'formik'
import * as Yup from 'yup'
import FormMessage from '../Elements/FormMessage/FormMessage'
import LogoIcon from '../Elements/SVGElements/LogoIcon'

interface LoginFormProps {
	onSubmit: (values: LoginFormValues) => Promise<void>
	toggleForm: () => void
	forgotPassword?: () => void
	isShowTitle?: boolean
}

const LoginForm: React.FC<LoginFormProps> = ({
	onSubmit,
	toggleForm = () => {},
	forgotPassword = () => {},
	isShowTitle = true,
}) => {
	const [formMessage, setFormMessage] = useState<FormMessageTypes | null>(null)
	const [isLoading, setIsLoading] = useState<boolean>(false)
	const initialValues: LoginFormValues = { email: '', password: '' }

	const schema = Yup.object().shape({
		email: Yup.string().email('Please enter a valid email').required('This field is required'),
		password: Yup.string()
			.min(8, 'Password must be at least 8 characters')
			.required('This field is required'),
	})

	const handleSubmit = async (values: LoginFormValues) => {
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
				<div className="flex flex-col justify-center items-center mb-8">
					<LogoIcon classNames="mb-2 w-12" />
					<Title titleType="h3" classNames="text-center">
						Log in to your account
					</Title>
				</div>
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
						<InputField
							type="password"
							name="password"
							placeholder="Password"
							label="Password"
							classNames="mb-4"
							required
						/>
						<div className="flex justify-end items-center mb-4">
							<Button
								buttonType="text"
								onClick={(e) => {
									e.preventDefault()
									forgotPassword?.()
								}}
							>
								Forgot password
							</Button>
						</div>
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
							Log in
						</Button>
						<GoogleButton classNames="mb-8" />
						<p className="text-center">
							Don't have an account?{' '}
							<Button buttonType="text" onClick={toggleForm} classNames="inline-flex">
								Sign up
							</Button>
							.
						</p>
					</Form>
				)}
			</Formik>
		</div>
	)
}

export default LoginForm
