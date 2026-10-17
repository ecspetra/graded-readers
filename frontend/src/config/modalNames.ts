import {
	type ChangePasswordFormValues,
	type EditProfileFormValues,
	type Profile,
} from '../types/auth'
import { type AnyBook } from '../types/book'

export interface ModalPropsMap {
	auth: Record<string, never>
	verifyEmail: Record<string, never>
	downloadBook: { book: AnyBook }
	outOfCredits: Record<string, never>
	upgradeToPro: Record<string, never>
	deleteBook: { book: AnyBook; onConfirm: (language: string, level: string) => void }
	deleteProfile: { profile: Profile; onConfirm: (id: number) => void }
	editProfile: {
		initialValues: EditProfileFormValues
		onSubmit: (values: EditProfileFormValues) => Promise<void>
	}
	changePassword: { onSubmit: (values: ChangePasswordFormValues) => Promise<void> }
}

export type ModalName = keyof ModalPropsMap
