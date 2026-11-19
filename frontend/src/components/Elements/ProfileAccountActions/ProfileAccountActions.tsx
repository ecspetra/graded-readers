import { type JSX } from 'react'
import ChevronIcon from '../SVGElements/ChevronIcon'
import DeleteIcon from '../SVGElements/DeleteIcon'
import PasswordIcon from '../SVGElements/PasswordIcon'
import SignoutIcon from '../SVGElements/SignoutIcon'

interface AccountActionRowProps {
	icon: JSX.Element
	label: string
	onClick: () => void
}

const AccountActionRow: React.FC<AccountActionRowProps> = ({ icon, label, onClick }) => (
	<button
		onClick={onClick}
		className={`flex items-center gap-3 px-4 py-3 w-full text-left text-ink-muted hover:bg-subtle duration-300`}
	>
		{icon}
		<span className="flex-1 font-semibold text-ink-muted text-sm">{label}</span>
		<ChevronIcon classNames="size-3 -rotate-90 flex-none" />
	</button>
)

interface ProfileAccountActionsProps {
	onChangePassword: () => void
	onSignOut: () => void
	onDeleteAccount: () => void
}

const ProfileAccountActions: React.FC<ProfileAccountActionsProps> = ({
	onChangePassword,
	onSignOut,
	onDeleteAccount,
}) => {
	return (
		<div className="card-border rounded-2xl overflow-hidden">
			<AccountActionRow
				icon={<PasswordIcon classNames="size-5 flex-none" />}
				label="Change password"
				onClick={onChangePassword}
			/>
			<div className="bg-line h-px" />
			<AccountActionRow
				icon={<SignoutIcon classNames="size-5 flex-none" />}
				label="Sign out"
				onClick={onSignOut}
			/>
			<div className="bg-line h-px" />
			<AccountActionRow
				icon={<DeleteIcon classNames="size-5 flex-none" />}
				label="Delete account"
				onClick={onDeleteAccount}
			/>
		</div>
	)
}

export default ProfileAccountActions
