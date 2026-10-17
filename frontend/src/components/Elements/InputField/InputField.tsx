import { FormikContext } from 'formik'
import { forwardRef, useContext, useState, type InputHTMLAttributes, type JSX } from 'react'
import EmailIcon from '../SVGElements/EmailIcon'
import InvisibleIcon from '../SVGElements/InvisibleIcon'
import PasswordIcon from '../SVGElements/PasswordIcon'
import VisibleIcon from '../SVGElements/VisibleIcon'

export type InputType = 'text' | 'email' | 'password'

export interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
	type: InputType
	name: string
	icon?: JSX.Element
	id?: string
	label?: string
	placeholder?: string
	classNames?: string
	required?: boolean
}

const InputField = forwardRef<HTMLInputElement, InputFieldProps>(
	(
		{ type, name, icon, id, label, placeholder, classNames = '', required = false, ...props },
		ref,
	) => {
		// Поле работает и внутри Formik, и как обычный input (например, поиск в фильтрах списков)
		const formik = useContext(FormikContext)
		const field = formik?.getFieldProps(name) ?? {}
		const meta = formik?.getFieldMeta(name)

		const [isPasswordVisible, setIsPasswordVisible] = useState(false)
		const isPasswordInput = type === 'password'
		const isShowIcon = type === 'password' || type === 'email' || icon

		const handleTogglePassword = () => setIsPasswordVisible((prev) => !prev)

		const inputType = isPasswordInput && isPasswordVisible ? 'text' : type
		const showError = meta?.touched && meta.error

		const getInputIcon = () => {
			switch (type) {
				case 'password':
					return <PasswordIcon classNames="size-5" />
				case 'email':
					return <EmailIcon classNames="size-5" />
				default:
					return icon
			}
		}

		return (
			<div className={`flex flex-col w-full ${classNames}`}>
				{label && (
					<label
						htmlFor={id || name}
						className="mb-1 w-full font-semibold text-text_secondary_color"
					>
						{label}
					</label>
				)}
				<div className="relative w-full">
					{isShowIcon && (
						<span className="top-1/2 left-3 absolute text-text_secondary_color -translate-y-1/2">
							{getInputIcon()}
						</span>
					)}
					<input
						ref={ref}
						type={inputType}
						id={id || name}
						placeholder={`${placeholder} ${required ? '*' : ''}`}
						required={required}
						aria-required={required}
						{...field}
						{...props}
						className={`w-full h-10 font-semibold card-bg-color border ${
							showError ? 'border-blush_pink' : 'input-border'
						} duration-300 hover:border-royal_lilac rounded-lg px-3 outline-none focus-visible:ring-3 focus-visible:ring-[rgba(var(--color-royal-lilac),0.2)] focus-visible:border-royal_lilac ${
							isShowIcon ? 'pl-10' : ''
						} ${isPasswordInput ? 'pr-10' : ''}`}
					/>
					{isPasswordInput && (
						<button
							type="button"
							onClick={handleTogglePassword}
							className="top-1/2 right-3 absolute text-text_secondary_color -translate-y-1/2"
							tabIndex={-1}
						>
							{isPasswordVisible ? (
								<InvisibleIcon classNames="size-5" />
							) : (
								<VisibleIcon classNames="size-5" />
							)}
						</button>
					)}
				</div>
				{showError && <span className="mt-1 text-blush_pink text-sm">{meta?.error}</span>}
			</div>
		)
	},
)

InputField.displayName = 'InputField'

export default InputField
