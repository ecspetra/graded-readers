import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { useOpenModal } from '../../../hooks/useOpenModal'
import Button from '../../Elements/Button/Button'
import CreditsIndicator from '../../Elements/CreditsIndicator/CreditsIndicator'
import ProfileAccountActions from '../../Elements/ProfileAccountActions/ProfileAccountActions'
import EditIcon from '../../Elements/SVGElements/EditIcon'
import UserIcon from '../../Elements/UserIcon/UserIcon'

const ProfileCard: React.FC = () => {
	const { firstName, lastName, email, changePassword, updateProfile, logout, deleteAccount } =
		useAuth()
	const openModal = useOpenModal()
	const navigate = useNavigate()

	const handleSignOut = async () => {
		await logout()
		navigate(ROUTES.AUTH)
	}

	const handleDeleteAccount = async () => {
		await deleteAccount()
		navigate(ROUTES.AUTH, { replace: true })
	}

	return (
		<div className="relative grow basis-[320px] p-6 overflow-hidden card">
			<Button
				buttonType="neutral"
				buttonSize="small"
				buttonIcon={<EditIcon classNames="size-4" />}
				onClick={() =>
					openModal('editProfile', {
						initialValues: { firstName, lastName },
						onSubmit: updateProfile,
					})
				}
				classNames="absolute right-6 top-6"
			/>
			<div>
				<UserIcon size="large" classNames="z-10 mb-4" />
				<div className="flex justify-between items-start gap-2 mb-1">
					<div className="flex flex-wrap items-center gap-2">
						<span className="font-bold text-lg leading-tight">
							{firstName} {lastName}
						</span>
					</div>
				</div>
				<p className="font-medium text-ink-muted break-all">{email}</p>
				<CreditsIndicator isShowInProfile />
				<ProfileAccountActions
					onChangePassword={() => openModal('changePassword', { onSubmit: changePassword })}
					onSignOut={handleSignOut}
					onDeleteAccount={() => openModal('deleteProfile', { onConfirm: handleDeleteAccount })}
				/>
			</div>
		</div>
	)
}

export default ProfileCard
