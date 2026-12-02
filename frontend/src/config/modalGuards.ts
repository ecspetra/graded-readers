import type { AuthState } from '../hooks/useAuth'
import type { PropslessModalName } from './modalNames'

export type ModalGuard = (auth: AuthState) => PropslessModalName | null

export const compose =
	(...guards: ModalGuard[]): ModalGuard =>
	(auth) => {
		for (const guard of guards) {
			const substitute = guard(auth)
			if (substitute) return substitute
		}
		return null
	}

export const requireAuth: ModalGuard = (auth) => (auth.user ? null : 'auth')

export const requireVerifiedEmail: ModalGuard = (auth) =>
	auth.isVerifiedUser ? null : 'verifyEmail'

export const requireConversionsLeft: ModalGuard = (auth) =>
	auth.isOutOfConversions ? 'outOfCredits' : null

export const requireAuthAndVerifiedEmail = compose(requireAuth, requireVerifiedEmail)

export const requireConversionAllowance = compose(
	requireAuth,
	requireVerifiedEmail,
	requireConversionsLeft,
)
