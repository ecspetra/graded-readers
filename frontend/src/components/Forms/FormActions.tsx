import Button from '../Elements/Button/Button'

interface FormActionsProps {
	isSubmitting: boolean
	submitText?: string
	onCancel: () => void
}

const FormActions = ({ isSubmitting, submitText = 'Save', onCancel }: FormActionsProps) => (
	<div className="flex sm:flex-row flex-col-reverse gap-3 mt-2">
		<Button variant="default" className="flex-1" onClick={onCancel} disabled={isSubmitting}>
			Cancel
		</Button>
		<Button variant="primary" className="flex-1" type="submit" isLoading={isSubmitting}>
			{submitText}
		</Button>
	</div>
)

export default FormActions
