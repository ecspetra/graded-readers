import { Form, Formik } from 'formik'
import { getApiErrorMessages } from '../../api/auth'
import { useState } from 'react'
import * as Yup from 'yup'
import { type ChangePasswordFormValues } from '../../types/auth'
import { type FormMessageTypes } from '../../types/formMessage'
import Button from '../Elements/Button/Button'
import FormMessage from '../Elements/FormMessage/FormMessage'
import InputField from '../Elements/InputField/InputField'

interface ChangePasswordFormProps {
	onSubmit: (values: ChangePasswordFormValues) => Promise<void>
	onCancel: () => void
}

const initialValues: ChangePasswordFormValues = {
	currentPassword: '',
	password: '',
	passwordConfirmation: '',
}

const schema = Yup.object({
	currentPassword: Yup.string().required('This field is required'),
	password: Yup.string()
		.min(8, 'Password must be at least 8 characters')
		.required('This field is required'),
	passwordConfirmation: Yup.string()
		.oneOf([Yup.ref('password')], 'Passwords do not match')
		.required('This field is required'),
})

const ChangePasswordForm: React.FC<ChangePasswordFormProps> = ({ onSubmit, onCancel }) => {
	const [formMessage, setFormMessage] = useState<FormMessageTypes | null>(null)

	const handleSubmit = async (values: ChangePasswordFormValues) => {
		setFormMessage(null)
		try {
			await onSubmit(values)
		} catch (error) {
			setFormMessage({ type: 'error', messages: getApiErrorMessages(error) })
		}
	}

	return (
		<Formik initialValues={initialValues} validationSchema={schema} onSubmit={handleSubmit}>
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
						required
					/>
					<InputField
						type="password"
						name="passwordConfirmation"
						label="Confirm new password"
						placeholder="Confirm new password"
						required
					/>
					{formMessage && <FormMessage type={formMessage.type} message={formMessage.messages} />}
					<div className="flex gap-3 mt-2">
						<Button buttonType="default" classNames="flex-1" onClick={onCancel}>
							Cancel
						</Button>
						<Button
							buttonType="primary"
							classNames="flex-1"
							htmlType="submit"
							isLoading={isSubmitting}
						>
							Save
						</Button>
					</div>
				</Form>
			)}
		</Formik>
	)
}

export default ChangePasswordForm
