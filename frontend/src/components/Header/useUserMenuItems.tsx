import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { useSignOut } from '../../hooks/useSignOut'
import type { AuthUser } from '../../types/auth'
import type { DropdownItem } from '../Elements/Dropdown/Dropdown'
import UpgradeIcon from '../Elements/SVGElements/UpgradeIcon'
import { UserAvatar } from '../Elements/UserIcon/UserAvatar'

interface UseUserMenuItemsParams {
	user: AuthUser | null
	conversionsLeft: number
}

const ITEM_CLASS_NAME = 'px-4 py-2'

export const useUserMenuItems = ({
	user,
	conversionsLeft,
}: UseUserMenuItemsParams): DropdownItem[] => {
	const navigate = useNavigate()
	const signOut = useSignOut()

	return [
		{
			key: 'profile-summary',
			disabled: true,
			className: 'data-[disabled]:text-ink bg-transparent cursor-default',
			label: (
				<span className="flex items-start gap-3 mb-4 pb-4 border-line border-b w-full min-w-0">
					<UserAvatar className="flex-none" />
					{user && (
						<span className="min-w-0">
							<span className="block mb-1 font-bold text-ink text-base truncate leading-tight">
								{user.display}
							</span>
							<span className="block font-medium text-ink-muted text-sm truncate leading-tight">
								{user.email}
							</span>
						</span>
					)}
				</span>
			),
		},
		{
			key: 'view-profile',
			label: 'View Profile',
			className: ITEM_CLASS_NAME,
			onSelect: () => void navigate(ROUTES.PROFILE),
		},
		{
			key: 'conversions',
			label: (
				<span className="flex justify-between items-center gap-2 w-full">
					Free conversions: {conversionsLeft} left
					<UpgradeIcon color="var(--ink)" className="flex-none size-5" />
				</span>
			),
			className: ITEM_CLASS_NAME,
			onSelect: () => void navigate(ROUTES.CONVERSIONS),
		},
		{
			key: 'sign-out',
			label: 'Sign out',
			className: ITEM_CLASS_NAME,
			onSelect: () => void signOut(),
		},
	]
}
