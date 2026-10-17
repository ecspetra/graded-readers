import { Form, Formik } from 'formik'
import { getApiErrorMessages } from '../../api/auth'
import { useState } from 'react'
import * as Yup from 'yup'
import { type EditProfileFormValues } from '../../types/auth'
import { type FormMessageTypes } from '../../types/formMessage'
import Button from '../Elements/Button/Button'
import FormMessage from '../Elements/FormMessage/FormMessage'
import InputField from '../Elements/InputField/InputField'

interface EditProfileFormProps {
	initialValues: EditProfileFormValues
	onSubmit: (values: EditProfileFormValues) => Promise<void>
	onCancel: () => void
}

const schema = Yup.object({
	firstName: Yup.string().required('This field is required'),
	lastName: Yup.string().required('This field is required'),
	email: Yup.string().email('Please enter a valid email').required('This field is required'),
})

const EditProfileForm: React.FC<EditProfileFormProps> = ({ initialValues, onSubmit, onCancel }) => {
	const [formMessage, setFormMessage] = useState<FormMessageTypes | null>(null)

	const handleSubmit = async (values: EditProfileFormValues) => {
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
						type="text"
						name="firstName"
						placeholder="First name"
						label="First name"
						required
					/>
					<InputField
						type="text"
						name="lastName"
						placeholder="Last name"
						label="Last name"
						required
					/>
					<InputField type="email" name="email" placeholder="Email" label="Email" required />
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

export default EditProfileForm
