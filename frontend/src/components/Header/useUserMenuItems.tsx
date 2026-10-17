import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { useThemeContext } from '../../context/ThemeContext'
import type { AuthUser } from '../../types/auth'
import type { DropdownItem } from '../Elements/Dropdown/Dropdown'
import ProLabel from '../Elements/ProLabel/ProLabel'
import UpgradeIcon from '../Elements/SVGElements/UpgradeIcon'
import UserIcon from '../Elements/UserIcon/UserIcon'

interface UseUserMenuItemsParams {
	user: AuthUser | null
	isProSubscribed: boolean
	logout: () => Promise<unknown>
}

export const useUserMenuItems = ({
	user,
	isProSubscribed,
	logout,
}: UseUserMenuItemsParams): DropdownItem[] => {
	const navigate = useNavigate()
	const { isLightTheme } = useThemeContext()

	const items: DropdownItem[] = [
		{
			key: 'profile-summary',
			disabled: true,
			itemClassNames:
				'data-[disabled]:!opacity-100 data-[disabled]:!bg-transparent data-[disabled]:hover:!bg-transparent',
			label: (
				<span
					className={`${isLightTheme ? 'border-mist_gray' : 'border-iron_gray'} pb-6 mb-6 border-b w-full`}
				>
					<span className="flex justify-start items-start gap-2">
						<UserIcon />
						{user && (
							<span>
								<span className="flex justify-start items-center gap-2 mb-1 font-bold text-text_primary_color text-base leading-none">
									{user.display} {isProSubscribed && <ProLabel />}
								</span>
								<span className="block font-medium text-text_secondary_color text-sm leading-none">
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
			onSelect: () => navigate(ROUTES.PROFILE),
		},
		{
			key: 'upgrade-to-pro',
			label: (
				<span className="flex justify-between items-center gap-2 w-full">
					<span className="flex justify-start items-center">Upgrade to PRO</span>
					<UpgradeIcon color="rgb(var(--color-dark-navy))" classNames="size-5" />
				</span>
			),
			itemClassNames: 'px-4 py-2',
			onSelect: () => navigate(ROUTES.UPGRADE_TO_PRO),
		},
		{
			key: 'sign-out',
			label: <span>Sign out</span>,
			itemClassNames: 'px-4 py-2',
			onSelect: async () => {
				await logout()
				navigate(ROUTES.AUTH)
			},
		},
	]

	return items
}
