import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { useSignOut } from '../../hooks/useSignOut'
import type { AuthUser } from '../../types/auth'
import type { DropdownItem } from '../Elements/Dropdown/Dropdown'
import UpgradeIcon from '../Elements/SVGElements/UpgradeIcon'
import UserIcon from '../Elements/UserIcon/UserIcon'

interface UseUserMenuItemsParams {
	user: AuthUser | null
	conversionsLeft: number
}

export const useUserMenuItems = ({
	user,
	conversionsLeft,
}: UseUserMenuItemsParams): DropdownItem[] => {
	const navigate = useNavigate()
	const signOut = useSignOut()

	const items: DropdownItem[] = [
		{
			key: 'profile-summary',
			disabled: true,
			itemClassNames:
				'data-[disabled]:!opacity-100 data-[disabled]:!bg-transparent data-[disabled]:hover:!bg-transparent',
			label: (
				<span className={`border-line pb-6 mb-6 border-b w-full`}>
					<span className="flex items-start gap-2">
						<UserIcon />
						{user && (
							<span>
								<span className="flex items-center gap-2 mb-1 font-bold text-ink text-base leading-none">
									{user.display}
								</span>
								<span className="block font-medium text-ink-muted text-sm leading-none">
									{user.email}
								</span>
							</span>
						)}
					</span>
				</span>
			),
		},
		{
			key: 'view-profile',
			label: <span>View Profile</span>,
			itemClassNames: 'px-4 py-2',
			onSelect: () => void navigate(ROUTES.PROFILE),
		},
		{
			key: 'conversions',
			label: (
				<span className="flex justify-between items-center gap-2 w-full">
					<span className="flex items-center">Free conversions: {conversionsLeft} left</span>
					<UpgradeIcon color="var(--ink)" classNames="size-5" />
				</span>
			),
			itemClassNames: 'px-4 py-2',
			onSelect: () => void navigate(ROUTES.CONVERSIONS),
		},
		{
			key: 'sign-out',
			label: <span>Sign out</span>,
			itemClassNames: 'px-4 py-2',
			onSelect: () => void signOut(),
		},
	]

	return items
}
