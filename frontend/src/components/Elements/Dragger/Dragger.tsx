import { type DragEvent, type KeyboardEvent, type ReactNode, useRef, useState } from 'react'
import { cn } from '../../../lib/cn'

interface DraggerProps {
	accept?: string
	disabled?: boolean
	className?: string
	onFileSelect: (file: File) => void
	hasUploadedFiles?: boolean
	label?: string
	children: ReactNode
}

const Dragger = ({
	accept,
	disabled = false,
	className,
	onFileSelect,
	hasUploadedFiles = false,
	label = 'Upload a file',
	children,
}: DraggerProps) => {
	const inputRef = useRef<HTMLInputElement>(null)
	const [isDragging, setIsDragging] = useState(false)

	const openFileDialog = () => {
		if (!disabled) inputRef.current?.click()
	}

	const handleFiles = (files: FileList | null) => {
		const file = files?.[0]
		if (file) onFileSelect(file)
	}

	const handleDragOver = (event: DragEvent) => {
		event.preventDefault()
		if (!disabled) setIsDragging(true)
	}

	const handleDrop = (event: DragEvent) => {
		event.preventDefault()
		setIsDragging(false)
		if (!disabled) handleFiles(event.dataTransfer.files)
	}

	const handleKeyDown = (event: KeyboardEvent) => {
		if (event.key !== 'Enter' && event.key !== ' ') return
		event.preventDefault()
		openFileDialog()
	}

	return (
		<div
			role={disabled ? undefined : 'button'}
			tabIndex={disabled ? undefined : 0}
			aria-label={disabled ? undefined : label}
			className={cn(
				'border-2 border-dashed rounded-xl transition-colors duration-300',
				disabled ? 'cursor-default' : 'cursor-pointer',
				hasUploadedFiles ? 'p-0 border-transparent' : 'p-4 sm:p-6 border-line hover:border-accent',
				isDragging && 'border-accent bg-accent/5',
				className,
			)}
			onClick={openFileDialog}
			onKeyDown={handleKeyDown}
			onDragOver={handleDragOver}
			onDragLeave={() => setIsDragging(false)}
			onDrop={handleDrop}
		>
			<input
				ref={inputRef}
				type="file"
				accept={accept}
				hidden
				onChange={(event) => {
					handleFiles(event.target.files)
					event.target.value = ''
				}}
			/>
			{children}
		</div>
	)
}

export default Dragger
