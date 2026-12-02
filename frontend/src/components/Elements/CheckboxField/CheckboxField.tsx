import { useField } from 'formik'
import { type InputHTMLAttributes, useId } from 'react'
import { cn } from '../../../lib/cn'
import TickIcon from '../SVGElements/TickIcon'

interface CheckboxFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
	name: string
	label: string
}

const CheckboxField = ({ name, label, className, id, ...props }: CheckboxFieldProps) => {
	const [field, meta] = useField({ name, type: 'checkbox' })
	const generatedId = useId()
	const inputId = id ?? generatedId
	const errorId = `${inputId}-error`
	const error = meta.touched ? meta.error : undefined

	return (
		<div className={className}>
			<label htmlFor={inputId} className="group flex items-start gap-2 cursor-pointer">
				<span
					className={cn(
						'relative flex flex-none justify-center items-center mt-0.5 border rounded-md size-5 transition-colors duration-300 group-hover:border-accent focus-ring-within',
						field.checked ? 'bg-accent border-accent' : 'bg-card border-line-strong',
						error && 'border-danger',
					)}
				>
					<input
						{...field}
						{...props}
						id={inputId}
						type="checkbox"
						aria-invalid={Boolean(error)}
						aria-describedby={error ? errorId : undefined}
						className="absolute inset-0 opacity-0 cursor-pointer"
					/>
					{field.checked && <TickIcon className="size-3 text-on-solid" />}
				</span>
				<span>{label}</span>
			</label>
			{error && (
				<p id={errorId} className="mt-1 ml-7 text-danger text-sm">
					{error}
				</p>
			)}
		</div>
	)
}

export default CheckboxField
