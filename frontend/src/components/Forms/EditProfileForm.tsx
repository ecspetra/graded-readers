import { Form, Formik } from 'formik'
import * as Yup from 'yup'
import { requiredString } from '../../config/validation'
import { useFormSubmit } from '../../hooks/useFormSubmit'
import type { EditProfileFormValues } from '../../types/auth'
import FormMessage from '../Elements/FormMessage/FormMessage'
import InputField from '../Elements/InputField/InputField'
import FormActions from './FormActions'

interface EditProfileFormProps {
	initialValues: EditProfileFormValues
	onSubmit: (values: EditProfileFormValues) => Promise<void>
	onCancel: () => void
}

const SCHEMA = Yup.object({
	firstName: requiredString(),
	lastName: requiredString(),
})

const EditProfileForm = ({ initialValues, onSubmit, onCancel }: EditProfileFormProps) => {
	const { formMessage, handleSubmit } = useFormSubmit((values: EditProfileFormValues) =>
		onSubmit(SCHEMA.cast(values)),
	)

	return (
		<Formik initialValues={initialValues} validationSchema={SCHEMA} onSubmit={handleSubmit}>
			{({ isSubmitting }) => (
				<Form noValidate className="flex flex-col gap-4">
					<InputField
						type="text"
						name="firstName"
						label="First name"
						placeholder="First name"
						required
					/>
					<InputField
						type="text"
						name="lastName"
						label="Last name"
						placeholder="Last name"
						required
					/>
					{formMessage && <FormMessage type={formMessage.type} message={formMessage.messages} />}
					<FormActions isSubmitting={isSubmitting} onCancel={onCancel} />
				</Form>
			)}
		</Formik>
	)
}

export default EditProfileForm
