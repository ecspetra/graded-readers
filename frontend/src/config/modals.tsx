import { type FC } from 'react'
import AuthModal from '../components/Elements/Modals/AuthModal'
import ChangePasswordModal from '../components/Elements/Modals/ChangePasswordModal'
import DeleteBookModal from '../components/Elements/Modals/DeleteBookModal'
import DeleteProfileModal from '../components/Elements/Modals/DeleteProfileModal'
import DownloadBookModal from '../components/Elements/Modals/DownloadBookModal'
import EditProfileModal from '../components/Elements/Modals/EditProfileModal'
import OutOfCreditsModal from '../components/Elements/Modals/OutOfCreditsModal'
import UpgradeToProModal from '../components/Elements/Modals/UpgradeToProModal'
import VerifyEmailModal from '../components/Elements/Modals/VerifyEmailModal'
import { type ModalName, type ModalPropsMap } from './modalNames'

export type { ModalName, ModalPropsMap } from './modalNames'

interface ModalRegistryEntry<K extends ModalName> {
	component: FC<ModalPropsMap[K] & { onClose: () => void }>
	contentClassName?: string
}

export const MODAL_REGISTRY: { [K in ModalName]: ModalRegistryEntry<K> } = {
	auth: { component: AuthModal, contentClassName: 'max-w-md' },
	verifyEmail: { component: VerifyEmailModal, contentClassName: 'max-w-md' },
	downloadBook: { component: DownloadBookModal },
	outOfCredits: { component: OutOfCreditsModal },
	upgradeToPro: { component: UpgradeToProModal, contentClassName: 'max-w-md' },
	deleteBook: { component: DeleteBookModal },
	deleteProfile: { component: DeleteProfileModal },
	editProfile: { component: EditProfileModal },
	changePassword: { component: ChangePasswordModal },
}
