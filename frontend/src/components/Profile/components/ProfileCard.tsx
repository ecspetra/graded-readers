import { useAuth } from '../../../hooks/useAuth'
import { useOpenModal } from '../../../hooks/useOpenModal'
import Button from '../../Elements/Button/Button'
import CreditsIndicator from '../../Elements/CreditsIndicator/CreditsIndicator'
import ProLabel from '../../Elements/ProLabel/ProLabel'
import ProfileAccountActions from '../../Elements/ProfileAccountActions/ProfileAccountActions'
import EditIcon from '../../Elements/SVGElements/EditIcon'
import UserIcon from '../../Elements/UserIcon/UserIcon'

const ProfileCard: React.FC = () => {
	const { firstName, lastName, email, isProSubscribed, changePassword, updateProfile, logout } =
		useAuth()
	const openModal = useOpenModal()

	return (
		<div className="relative flex-none p-6 w-full max-w-xs overflow-hidden card">
			<Button
				buttonType="neutral"
				buttonSize="small"
				buttonIcon={<EditIcon classNames="size-4" />}
				onClick={() =>
					openModal('editProfile', {
						initialValues: { firstName, lastName, email },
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
						{isProSubscribed && <ProLabel />}
					</div>
				</div>
				<p className="font-medium text-text_secondary_color">{email}</p>
				<CreditsIndicator isShowInProfile />
				<ProfileAccountActions
					onChangePassword={() => openModal('changePassword', { onSubmit: changePassword })}
					onSignOut={logout}
				/>
			</div>
		</div>
	)
}

export default ProfileCard
