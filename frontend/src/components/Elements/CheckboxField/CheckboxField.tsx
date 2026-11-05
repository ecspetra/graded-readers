import React, { useState } from 'react'
import { useField } from 'formik'
import TickIcon from '../SVGElements/TickIcon'

interface CheckboxFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
	name: string
	label: string
	classNames?: string
}

const CheckboxField: React.FC<CheckboxFieldProps> = ({ name, label, classNames, ...props }) => {
	const [field, meta] = useField({ name, type: 'checkbox' })
	const [isFocused, setIsFocused] = useState(false)
	const showError = meta.touched && meta.error

	return (
		<label className={`flex items-start justify-start cursor-pointer group ${classNames}`}>
			<div
				className={`relative mt-[1px] w-5 h-5 border rounded-md mr-2 flex items-center justify-center 
						duration-300 outline-none group-hover:border-accent 
						${isFocused ? 'ring-3 ring-accent/20 border-accent' : ''} 
						${
							field.checked
								? 'bg-accent border-accent'
								: 'bg-card border-line-strong'
						} 
						${showError && 'border-danger'}`}
			>
				<input
					type="checkbox"
					{...field}
					{...props}
					className="absolute w-full h-full opacity-0 cursor-pointer"
					onFocus={() => setIsFocused(true)}
					onBlur={() => setIsFocused(false)}
				/>
				{field.checked && (
					<span className="text-on-solid">
						<TickIcon classNames="size-3" />
					</span>
				)}
			</div>
			<div>
				<span>{label}</span>
				{showError && <div className="text-danger text-sm">{meta.error}</div>}
			</div>
		</label>
	)
}

export default CheckboxField
