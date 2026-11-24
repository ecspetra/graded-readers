import { type ChangePasswordFormValues, type EditProfileFormValues } from '../types/auth'
import { type AnyBook } from '../types/book'

// eslint-disable-next-line @typescript-eslint/no-generated-empty-object-type
type NoProps = Record<never, never>

export interface ModalPropsMap {
	auth: NoProps
	verifyEmail: NoProps
	downloadBook: { book: AnyBook }
	outOfCredits: NoProps
	deleteBook: { book: AnyBook; onConfirm: (versionId: string | null) => Promise<void> }
	deleteProfile: { onConfirm: () => Promise<void> }
	editProfile: {
		initialValues: EditProfileFormValues
		onSubmit: (values: EditProfileFormValues) => Promise<void>
	}
	changePassword: { onSubmit: (values: ChangePasswordFormValues) => Promise<void> }
}

export type ModalName = keyof ModalPropsMap

export type PropslessModalName = {
	[K in ModalName]: keyof ModalPropsMap[K] extends never ? K : never
}[ModalName]

export type ModalState = { [K in ModalName]: { name: K; props: ModalPropsMap[K] } }[ModalName]
