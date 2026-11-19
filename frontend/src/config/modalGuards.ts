import { useAuth } from '../hooks/useAuth'
import { type ModalName } from './modalNames'

type AuthState = ReturnType<typeof useAuth>

export type ModalGuard = (auth: AuthState) => ModalName | null

export const compose =
	(...guards: ModalGuard[]): ModalGuard =>
	(auth) => {
		for (const guard of guards) {
			const substitute = guard(auth)
			if (substitute) return substitute
		}
		return null
	}

export const requireAuth: ModalGuard = (auth) => (!auth.user ? 'auth' : null)

export const requireVerifiedEmail: ModalGuard = (auth) =>
	!auth.isVerifiedUser ? 'verifyEmail' : null

// Бесплатные конвертации закончились (оплаты пока нет)
export const requireConversionsLeft: ModalGuard = (auth) =>
	auth.isOutOfConversions ? 'outOfCredits' : null

export const requireAuthAndVerifiedEmail = compose(requireAuth, requireVerifiedEmail)
