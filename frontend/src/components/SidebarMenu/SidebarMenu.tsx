import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { useLayoutContext } from '../../context/LayoutContext'
import { useIsDesktop } from '../../hooks/useIsDesktop'
import { parseListType } from '../../types/book'
import Button from '../Elements/Button/Button'
import CreditsIndicator from '../Elements/CreditsIndicator/CreditsIndicator'
import CloseIcon from '../Elements/SVGElements/CloseIcon'
import CollapseIcon from '../Elements/SVGElements/CollapseIcon'
import CurrentlyReadingIcon from '../Elements/SVGElements/CurrentlyReadingIcon'
import FavoritesIcon from '../Elements/SVGElements/FavoritesIcon'
import FinishedBooksIcon from '../Elements/SVGElements/FinishedBooksIcon'
import LogoIcon from '../Elements/SVGElements/LogoIcon'
import LogoImage from '../Elements/SVGElements/LogoImage'
import MagicIcon from '../Elements/SVGElements/MagicIcon'
import MyBooksIcon from '../Elements/SVGElements/MyBooksIcon'
import ProfileIcon from '../Elements/SVGElements/ProfileIcon'
import PublicLibraryIcon from '../Elements/SVGElements/PublicLibraryIcon'
import VocabularyIcon from '../Elements/SVGElements/VocabularyIcon'
import ThemeSwitcher from '../Elements/ThemeSwitcher/ThemeSwitcher'
import Tooltip from '../Elements/Tooltip/Tooltip'

const SIDEBAR_GROUPS = [
	{
		label: 'Library',
		items: [
			{
				key: 'public_library',
				title: 'Public Library',
				icon: PublicLibraryIcon,
				route: ROUTES.LIBRARY,
				list: 'public_library',
			},
			{
				key: 'my_books',
				title: 'My Books',
				icon: MyBooksIcon,
				route: ROUTES.LIBRARY,
				list: 'my_books',
			},
			{
				key: 'currently_reading',
				title: 'Currently Reading',
				icon: CurrentlyReadingIcon,
				route: ROUTES.LIBRARY,
				list: 'currently_reading',
			},
			{
				key: 'finished',
				title: 'Finished',
				icon: FinishedBooksIcon,
				route: ROUTES.LIBRARY,
				list: 'finished',
			},
			{
				key: 'favorites',
				title: 'Favorites',
				icon: FavoritesIcon,
				route: ROUTES.LIBRARY,
				list: 'favorites',
			},
		],
	},
	{
		label: 'Tools',
		items: [
			{ key: 'vocabulary', title: 'Vocabulary', icon: VocabularyIcon, route: ROUTES.VOCABULARY },
			{ key: 'convert_book', title: 'Convert Book', icon: MagicIcon, route: ROUTES.ADD_BOOK },
		],
	},
	{
		label: 'Account',
		items: [{ key: 'profile', title: 'Profile', icon: ProfileIcon, route: ROUTES.PROFILE }],
	},
]

const SidebarMenu = () => {
	const [isCollapsedByUser, setIsCollapsedByUser] = useState(false)
	const { setSidebarWidth, isMobileMenuOpen, setIsMobileMenuOpen } = useLayoutContext()
	const isDesktop = useIsDesktop()
	const location = useLocation()
	const [params] = useSearchParams()

	const isCollapsible = isDesktop && !location.pathname.startsWith('/reader/')
	const isCollapsed = isDesktop && (isCollapsedByUser || !isCollapsible)

	useEffect(() => {
		setIsMobileMenuOpen(false)
	}, [location.pathname, location.search, setIsMobileMenuOpen])

	const toggleIsCollapsed = () => {
		if (!isCollapsible) return
		setIsCollapsedByUser(!isCollapsed)
	}

	const collapseButton = isDesktop ? (
		<Tooltip content={isCollapsed ? 'Expand' : 'Collapse'} side="right">
			<Button
				buttonType="neutral"
				buttonSize="small"
				onClick={toggleIsCollapsed}
				buttonIcon={<CollapseIcon classNames="size-5" />}
				classNames="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
				aria-label={isCollapsed ? 'Expand menu' : 'Collapse menu'}
			/>
		</Tooltip>
	) : (
		<Button
			buttonType="neutral"
			buttonSize="small"
			onClick={() => setIsMobileMenuOpen(false)}
			buttonIcon={<CloseIcon classNames="size-4" />}
			classNames="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
			aria-label="Close menu"
		/>
	)

	const sidebarWidth = isCollapsed ? 69 : 300

	const isOnBookPage = location.pathname.startsWith('/books/')

	const getIsLibraryItemActive = (key: string) => {
		if (location.pathname === ROUTES.LIBRARY) return parseListType(params.get('list')) === key
		return isOnBookPage && params.get('list') === key
	}

	useEffect(() => {
		setSidebarWidth(sidebarWidth)
	}, [sidebarWidth, setSidebarWidth])

	const mobilePosition = isMobileMenuOpen ? 'translate-x-0' : '-translate-x-[calc(100%+2rem)]'

	return (
		<>
			{!isDesktop && isMobileMenuOpen && (
				<div
					className="z-40 fixed inset-0 bg-[color-mix(in_oklab,var(--palette-dark-navy)_40%,transparent)]"
					onClick={() => setIsMobileMenuOpen(false)}
					aria-hidden
				/>
			)}
			<div
				className={
					isDesktop
						? 'flex-none h-[calc(100vh-32px)] sticky top-4 left-4 z-10 bg-transparent'
						: `fixed top-4 bottom-4 left-4 z-50 max-w-[calc(100vw-2rem)] transition-transform duration-300 ${mobilePosition}`
				}
				style={{ width: sidebarWidth }}
				aria-hidden={!isDesktop && !isMobileMenuOpen}
			>
				<div
					className={`bg-card card h-full flex flex-col items-center rounded-2xl gap-6 ${isCollapsed ? 'px-3 py-6' : 'px-6 py-6'}`}
				>
					{isCollapsed ? (
						<div
							className={`relative flex flex-col justify-between items-center px-4 pb-[14px] w-[calc(100%+1.5rem)]`}
						>
							<Link to={ROUTES.LIBRARY} className="flex justify-center items-center mx-auto">
								<LogoIcon classNames="w-[32px]" />
							</Link>
							{isCollapsible && <div className="relative mt-4 size-[31px]">{collapseButton}</div>}
						</div>
					) : (
						<div
							className={`relative flex justify-between items-center px-6 pb-[14px] w-[calc(100%+3rem)]`}
						>
							<Link to={ROUTES.LIBRARY} className="flex-none">
								<LogoImage />
							</Link>
							<span className="block relative size-[31px]">{collapseButton}</span>
						</div>
					)}
					<nav className="flex flex-col flex-grow gap-4 w-full overflow-y-auto">
						{SIDEBAR_GROUPS.map(({ label, items }, groupIndex) => (
							<div key={label}>
								{!isCollapsed && (
									<span className="block mb-4 ml-3 font-extrabold text-ink-muted text-xs uppercase tracking-wider">
										{label}
									</span>
								)}
								{groupIndex > 0 && isCollapsed && (
									<div className={`mb-3 mx-auto w-6 border-t border-line`} />
								)}
								<div className="flex flex-col gap-0.5">
									{items.map(({ title, icon: Icon, route, key, ...rest }) => {
										const list = 'list' in rest ? rest.list : undefined
										const isLibraryItem = route === ROUTES.LIBRARY && !!list
										const isActive = isLibraryItem
											? getIsLibraryItemActive(key)
											: !isOnBookPage && location.pathname === route
										const href = list ? `${route}?list=${list}` : route

										return (
											<div key={key}>
												{isCollapsed ? (
													<Tooltip content={title} side="right">
														<Link
															to={href}
															className={`relative group duration-300 flex items-center flex-none size-11 gap-3 p-0 rounded-lg justify-center hover:bg-subtle ${isActive && 'bg-subtle'}`}
														>
															<Icon
																classNames={`size-5 ${isActive ? 'text-accent' : 'text-ink'} group-hover:text-accent duration-300`}
															/>
															{isActive && (
																<span className="top-1/2 left-0 absolute bg-accent rounded-full w-0.5 h-4 -translate-y-1/2" />
															)}
														</Link>
													</Tooltip>
												) : (
													<Link
														to={href}
														className={`relative group duration-300 flex items-center flex-none h-10 gap-3 py-2 px-3 font-semibold rounded-lg justify-start overflow-hidden hover:bg-subtle ${isActive && 'bg-subtle'}`}
													>
														{isActive && (
															<span className="top-1/2 left-0 absolute bg-accent rounded-full w-0.5 h-5 -translate-y-1/2" />
														)}
														<Icon
															classNames={`size-5 flex-none ${isActive ? 'text-accent' : 'text-ink'} group-hover:text-accent duration-300`}
														/>
														<span
															className={`text-sm truncate ${isActive ? 'text-accent' : 'text-ink'} group-hover:text-accent duration-300`}
														>
															{title}
														</span>
													</Link>
												)}
											</div>
										)
									})}
								</div>
							</div>
						))}
					</nav>
					<CreditsIndicator isSimpleIcon={isCollapsed} />
					<ThemeSwitcher isSimpleIcon={isCollapsed} />
				</div>
			</div>
		</>
	)
}

export default SidebarMenu
