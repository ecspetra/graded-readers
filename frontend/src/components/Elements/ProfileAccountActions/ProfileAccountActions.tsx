import type { ReactElement } from 'react'
import type { IconProps } from '../SVGElements/types'
import ChevronIcon from '../SVGElements/ChevronIcon'
import DeleteIcon from '../SVGElements/DeleteIcon'
import PasswordIcon from '../SVGElements/PasswordIcon'
import SignoutIcon from '../SVGElements/SignoutIcon'

interface AccountAction {
	key: string
	icon: ReactElement<IconProps>
	label: string
	onClick: () => void
}

interface ProfileAccountActionsProps {
	onChangePassword: () => void
	onSignOut: () => void
	onDeleteAccount: () => void
}

const ProfileAccountActions = ({
	onChangePassword,
	onSignOut,
	onDeleteAccount,
}: ProfileAccountActionsProps) => {
	const actions: AccountAction[] = [
		{
			key: 'password',
			icon: <PasswordIcon className="flex-none size-5" />,
			label: 'Change password',
			onClick: onChangePassword,
		},
		{
			key: 'sign-out',
			icon: <SignoutIcon className="flex-none size-5" />,
			label: 'Sign out',
			onClick: onSignOut,
		},
		{
			key: 'delete',
			icon: <DeleteIcon className="flex-none size-5" />,
			label: 'Delete account',
			onClick: onDeleteAccount,
		},
	]

	return (
		<ul className="border border-line rounded-2xl overflow-hidden divide-y divide-line">
			{actions.map(({ key, icon, label, onClick }) => (
				<li key={key}>
					<button
						type="button"
						onClick={onClick}
						className="flex items-center gap-3 hover:bg-subtle px-4 py-3 w-full min-h-12 text-ink-muted text-left transition-colors duration-300"
					>
						{icon}
						<span className="flex-1 font-semibold text-sm">{label}</span>
						<ChevronIcon className="flex-none size-3 -rotate-90" />
					</button>
				</li>
			))}
		</ul>
	)
}

export default ProfileAccountActions
