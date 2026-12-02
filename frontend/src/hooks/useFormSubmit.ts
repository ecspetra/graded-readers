import { useState } from 'react'
import { getApiErrorMessages } from '../api/errors'
import type { FormMessageTypes } from '../types/formMessage'

interface UseFormSubmitOptions {
	successMessage?: string
}

export const useFormSubmit = <T>(
	onSubmit: (values: T) => Promise<unknown>,
	{ successMessage }: UseFormSubmitOptions = {},
) => {
	const [formMessage, setFormMessage] = useState<FormMessageTypes | null>(null)

	const handleSubmit = async (values: T) => {
		setFormMessage(null)
		try {
			await onSubmit(values)
			if (successMessage) setFormMessage({ type: 'success', messages: [successMessage] })
		} catch (error) {
			setFormMessage({ type: 'error', messages: getApiErrorMessages(error) })
		}
	}

	return { formMessage, setFormMessage, handleSubmit }
}
