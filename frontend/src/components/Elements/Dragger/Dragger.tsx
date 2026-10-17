import React, { useRef, useState } from 'react'

interface DraggerProps {
	accept?: string
	disabled?: boolean
	classNames?: string
	onFileSelect: (file: File) => void
	hasUploadedFiles?: boolean
	children: React.ReactNode
}

const Dragger: React.FC<DraggerProps> = ({
	accept,
	disabled,
	classNames = '',
	onFileSelect,
	hasUploadedFiles,
	children,
}) => {
	const inputRef = useRef<HTMLInputElement>(null)
	const [, setIsDragging] = useState(false)

	const handleFiles = (files: FileList | null) => {
		if (!files || !files[0]) return
		onFileSelect(files[0])
	}

	return (
		<div
			className={`${disabled ? 'cursor-default' : 'cursor-pointer'} ${hasUploadedFiles ? 'p-0 border-transparent' : 'p-6 border-mist_gray hover:border-royal_lilac'} border-dashed border-2 rounded-xl duration-300 ${classNames}`}
			onClick={() => !disabled && inputRef.current?.click()}
			onDragOver={(e) => {
				e.preventDefault()
				if (!disabled) setIsDragging(true)
			}}
			onDragLeave={() => setIsDragging(false)}
			onDrop={(e) => {
				e.preventDefault()
				setIsDragging(false)
				if (disabled) return
				handleFiles(e.dataTransfer.files)
			}}
		>
			<input
				ref={inputRef}
				type="file"
				accept={accept}
				hidden
				onChange={(e) => handleFiles(e.target.files)}
			/>
			{children}
		</div>
	)
}

export default Dragger
