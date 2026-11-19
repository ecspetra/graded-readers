import { type ChangePasswordFormValues, type EditProfileFormValues } from '../types/auth'
import { type AnyBook } from '../types/book'

export interface ModalPropsMap {
	auth: Record<string, never>
	verifyEmail: Record<string, never>
	downloadBook: { book: AnyBook }
	outOfCredits: Record<string, never>
	deleteBook: { book: AnyBook; onConfirm: (versionId: string | null) => Promise<void> }
	deleteProfile: { onConfirm: () => Promise<void> }
	editProfile: {
		initialValues: EditProfileFormValues
		onSubmit: (values: EditProfileFormValues) => Promise<void>
	}
	changePassword: { onSubmit: (values: ChangePasswordFormValues) => Promise<void> }
}

export type ModalName = keyof ModalPropsMap
