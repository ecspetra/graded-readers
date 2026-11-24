import { compose, type ModalGuard, requireAuth, requireVerifiedEmail } from './modalGuards'
import { type ModalName } from './modalNames'

export const MODAL_GUARDS: Partial<Record<ModalName, ModalGuard>> = {
	downloadBook: compose(requireAuth, requireVerifiedEmail),
	deleteBook: compose(requireAuth, requireVerifiedEmail),
	deleteProfile: requireAuth,
	editProfile: requireAuth,
	changePassword: requireAuth,
}
