import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { useOpenModal } from '../../../hooks/useOpenModal'
import { useSignOut } from '../../../hooks/useSignOut'
import Button from '../../Elements/Button/Button'
import CreditsIndicator from '../../Elements/CreditsIndicator/CreditsIndicator'
import ProfileAccountActions from '../../Elements/ProfileAccountActions/ProfileAccountActions'
import EditIcon from '../../Elements/SVGElements/EditIcon'
import { UserAvatar } from '../../Elements/UserIcon/UserAvatar'

const ProfileCard = () => {
	const { firstName, lastName, email, changePassword, updateProfile, deleteAccount } = useAuth()
	const openModal = useOpenModal()
	const navigate = useNavigate()
	const signOut = useSignOut()

	const handleDeleteAccount = async () => {
		await deleteAccount()
		void navigate(ROUTES.AUTH, { replace: true })
	}

	return (
		<section className="relative p-5 sm:p-6 overflow-hidden grow basis-[320px] card">
			<Button
				variant="neutral"
				size="small"
				icon={<EditIcon className="size-4" />}
				aria-label="Edit profile"
				onClick={() =>
					openModal('editProfile', {
						initialValues: { firstName, lastName },
						onSubmit: updateProfile,
					})
				}
				className="top-5 sm:top-6 right-5 sm:right-6 absolute"
			/>
			<UserAvatar size="large" className="mb-4" />
			<h1 className="mb-1 pr-12 font-bold text-lg break-words leading-tight">
				{firstName} {lastName}
			</h1>
			<p className="font-medium text-ink-muted break-all">{email}</p>
			<CreditsIndicator variant="profile" />
			<ProfileAccountActions
				onChangePassword={() => openModal('changePassword', { onSubmit: changePassword })}
				onSignOut={() => void signOut()}
				onDeleteAccount={() => openModal('deleteProfile', { onConfirm: handleDeleteAccount })}
			/>
		</section>
	)
}

export default ProfileCard
