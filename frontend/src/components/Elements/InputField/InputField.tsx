import { useField } from 'formik'
import { type InputHTMLAttributes, type ReactNode, type Ref, useId, useState } from 'react'
import { cn } from '../../../lib/cn'
import FieldLabel from '../FieldLabel/FieldLabel'
import EmailIcon from '../SVGElements/EmailIcon'
import InvisibleIcon from '../SVGElements/InvisibleIcon'
import PasswordIcon from '../SVGElements/PasswordIcon'
import VisibleIcon from '../SVGElements/VisibleIcon'

export type InputType = 'text' | 'email' | 'password'

export interface InputFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
	ref?: Ref<HTMLInputElement>
	type: InputType
	name: string
	icon?: ReactNode
	label?: string
}

const AUTO_COMPLETE: Partial<Record<string, string>> = {
	email: 'email',
	firstName: 'given-name',
	lastName: 'family-name',
	password: 'current-password',
	currentPassword: 'current-password',
}

const DEFAULT_ICONS: Partial<Record<InputType, ReactNode>> = {
	password: <PasswordIcon className="size-5" />,
	email: <EmailIcon className="size-5" />,
}

const InputField = ({
	ref,
	type,
	name,
	icon,
	id,
	label,
	placeholder,
	className,
	required = false,
	autoComplete,
	...props
}: InputFieldProps) => {
	const [field, meta] = useField(name)
	const generatedId = useId()
	const inputId = id ?? generatedId
	const errorId = `${inputId}-error`
	const [isPasswordVisible, setIsPasswordVisible] = useState(false)

	const isPasswordInput = type === 'password'
	const leadingIcon = icon ?? DEFAULT_ICONS[type]
	const error = meta.touched ? meta.error : undefined
	const placeholderText = placeholder && required ? `${placeholder} *` : placeholder

	return (
		<div className={cn('flex flex-col w-full min-w-0', className)}>
			{label && <FieldLabel htmlFor={inputId}>{label}</FieldLabel>}
			<div className="relative w-full">
				{leadingIcon && (
					<span className="top-1/2 left-3 absolute text-ink-muted -translate-y-1/2 pointer-events-none">
						{leadingIcon}
					</span>
				)}
				<input
					{...field}
					{...props}
					ref={ref}
					id={inputId}
					type={isPasswordInput && isPasswordVisible ? 'text' : type}
					placeholder={placeholderText}
					required={required}
					autoComplete={autoComplete ?? AUTO_COMPLETE[name]}
					aria-invalid={Boolean(error)}
					aria-describedby={error ? errorId : undefined}
					className={cn(
						'bg-card px-3 border rounded-xl w-full h-11 font-semibold text-base sm:text-[15px] transition-colors duration-300 hover:border-accent',
						error ? 'border-danger' : 'border-line-strong',
						leadingIcon && 'pl-10',
						isPasswordInput && 'pr-11',
					)}
				/>
				{isPasswordInput && (
					<button
						type="button"
						onClick={() => setIsPasswordVisible((visible) => !visible)}
						aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
						aria-pressed={isPasswordVisible}
						className="top-1/2 right-1 absolute flex justify-center items-center rounded-lg size-9 text-ink-muted -translate-y-1/2"
					>
						{isPasswordVisible ? (
							<InvisibleIcon className="size-5" />
						) : (
							<VisibleIcon className="size-5" />
						)}
					</button>
				)}
			</div>
			{error && (
				<span id={errorId} className="mt-1 text-danger text-sm">
					{error}
				</span>
			)}
		</div>
	)
}

export default InputField
