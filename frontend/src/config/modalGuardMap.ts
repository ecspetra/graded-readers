import { type ModalGuard, requireAuth, requireAuthAndVerifiedEmail } from './modalGuards'
import type { ModalName } from './modalNames'

export const MODAL_GUARDS: Partial<Record<ModalName, ModalGuard>> = {
	downloadBook: requireAuthAndVerifiedEmail,
	deleteBook: requireAuthAndVerifiedEmail,
	deleteProfile: requireAuth,
	editProfile: requireAuth,
	changePassword: requireAuth,
}
