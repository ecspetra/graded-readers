import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { parseLevelBooksPath } from '../../handlers/levelBooks'
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock'
import { useIsDesktop } from '../../hooks/useIsDesktop'
import { useKeyDown } from '../../hooks/useKeyDown'
import { useLayoutContext } from '../../hooks/useLayoutContext'
import { cn } from '../../lib/cn'
import { BOOKS_LISTS, parseListType } from '../../types/book'
import { SIDEBAR_WIDTH } from '../../constants/layout'
import Button from '../Elements/Button/Button'
import CreditsIndicator from '../Elements/CreditsIndicator/CreditsIndicator'
import CloseIcon from '../Elements/SVGElements/CloseIcon'
import CollapseIcon from '../Elements/SVGElements/CollapseIcon'
import LogoIcon from '../Elements/SVGElements/LogoIcon'
import LogoImage from '../Elements/SVGElements/LogoImage'
import Tooltip from '../Elements/Tooltip/Tooltip'
import { SIDEBAR_GROUPS, type SidebarItem } from './sidebarConfig'

interface SidebarLinkProps {
	item: SidebarItem
	isActive: boolean
	isCollapsed: boolean
}

const SidebarLink = ({ item: { title, href, Icon }, isActive, isCollapsed }: SidebarLinkProps) => {
	const link = (
		<Link
			to={href}
			aria-current={isActive ? 'page' : undefined}
			aria-label={isCollapsed ? title : undefined}
			className={cn(
				'group relative flex flex-none items-center gap-3 hover:bg-subtle rounded-lg font-semibold transition-colors duration-300',
				isCollapsed ? 'justify-center size-11' : 'px-3 py-2 h-11 lg:h-10 overflow-hidden',
				isActive && 'bg-subtle',
			)}
		>
			{isActive && (
				<span className="top-1/2 left-0 absolute bg-accent rounded-full w-0.5 h-4 -translate-y-1/2" />
			)}
			<Icon
				className={cn(
					'flex-none size-5 group-hover:text-accent transition-colors duration-300',
					isActive ? 'text-accent' : 'text-ink',
				)}
			/>
			{!isCollapsed && (
				<span
					className={cn(
						'text-sm truncate group-hover:text-accent transition-colors duration-300',
						isActive ? 'text-accent' : 'text-ink',
					)}
				>
					{title}
				</span>
			)}
		</Link>
	)

	return isCollapsed ? (
		<Tooltip content={title} side="right">
			{link}
		</Tooltip>
	) : (
		link
	)
}

const SidebarMenu = () => {
	const [isCollapsedByUser, setIsCollapsedByUser] = useState(false)
	const { setSidebarWidth, isMobileMenuOpen, setIsMobileMenuOpen } = useLayoutContext()
	const isDesktop = useIsDesktop()
	const { pathname, search } = useLocation()
	const [params] = useSearchParams()

	const isReader = pathname.startsWith('/reader/')
	const isCollapsible = isDesktop && !isReader
	const isCollapsed = isDesktop && (isCollapsedByUser || isReader)
	const isDrawerOpen = !isDesktop && isMobileMenuOpen
	const isOnBookPage = pathname.startsWith('/books/')
	const listParam = params.get('list')
	const sidebarWidth = isCollapsed ? SIDEBAR_WIDTH.collapsed : SIDEBAR_WIDTH.expanded

	const closeDrawer = () => setIsMobileMenuOpen(false)

	useEffect(() => {
		setIsMobileMenuOpen(false)
	}, [pathname, search, isDesktop, setIsMobileMenuOpen])

	useEffect(() => {
		setSidebarWidth(sidebarWidth)
	}, [sidebarWidth, setSidebarWidth])

	useBodyScrollLock(isDrawerOpen)
	useKeyDown(
		(event) => {
			if (event.key === 'Escape') closeDrawer()
		},
		{ enabled: isDrawerOpen, ignoreEditable: false },
	)

	const isItemActive = (item: SidebarItem) => {
		if (item.list) {
			if (pathname === ROUTES.LIBRARY) return parseListType(listParam) === item.list
			if (parseLevelBooksPath(pathname)) return item.list === BOOKS_LISTS.public_library.value
			return isOnBookPage && listParam === item.list
		}
		return !isOnBookPage && pathname === item.route
	}

	return (
		<>
			{isDrawerOpen && (
				<div
					aria-hidden="true"
					onClick={closeDrawer}
					className="z-40 fixed inset-0 bg-dark-navy/40 animate-fade-in"
				/>
			)}
			<aside
				id="sidebar-menu"
				aria-label="Main menu"
				inert={!isDesktop && !isMobileMenuOpen}
				style={{ width: sidebarWidth }}
				className={cn(
					isDesktop
						? 'top-4 z-10 sticky flex-none h-[calc(100dvh-2rem)]'
						: 'fixed top-2 bottom-2 left-2 z-50 max-w-[calc(100vw-1rem)] transition-transform duration-300 motion-reduce:transition-none',
					!isDesktop && (isMobileMenuOpen ? 'translate-x-0' : '-translate-x-[calc(100%+1rem)]'),
				)}
			>
				<div
					className={cn(
						'flex flex-col items-center gap-6 bg-card py-6 rounded-2xl h-full card',
						isCollapsed ? 'px-3' : 'px-4 sm:px-6',
					)}
				>
					<div
						className={cn(
							'flex items-center gap-3 pb-3.5 w-full',
							isCollapsed ? 'flex-col justify-center' : 'justify-between',
						)}
					>
						<Link to={ROUTES.LIBRARY} aria-label="Graded Readers home" className="flex-none">
							{isCollapsed ? <LogoIcon className="w-8" /> : <LogoImage />}
						</Link>
						{isCollapsible && (
							<Tooltip content={isCollapsed ? 'Expand' : 'Collapse'} side="right">
								<Button
									variant="neutral"
									size="small"
									icon={<CollapseIcon />}
									onClick={() => setIsCollapsedByUser(!isCollapsed)}
									aria-label={isCollapsed ? 'Expand menu' : 'Collapse menu'}
									aria-expanded={!isCollapsed}
								/>
							</Tooltip>
						)}
						{!isDesktop && (
							<Button
								variant="neutral"
								size="small"
								icon={<CloseIcon className="size-4" />}
								onClick={closeDrawer}
								aria-label="Close menu"
							/>
						)}
					</div>
					<nav className="flex flex-col flex-grow gap-4 w-full overflow-y-auto overscroll-contain">
						{SIDEBAR_GROUPS.map(({ label, items }, groupIndex) => (
							<div key={label} role="group" aria-label={label}>
								{isCollapsed ? (
									groupIndex > 0 && <div className="mx-auto mb-3 border-line border-t w-6" />
								) : (
									<span className="block mb-3 ml-3 font-extrabold text-ink-muted text-xs uppercase tracking-wider">
										{label}
									</span>
								)}
								<ul className={cn('flex flex-col gap-0.5', isCollapsed && 'items-center')}>
									{items.map((item) => (
										<li key={item.key}>
											<SidebarLink
												item={item}
												isActive={isItemActive(item)}
												isCollapsed={isCollapsed}
											/>
										</li>
									))}
								</ul>
							</div>
						))}
					</nav>
					<CreditsIndicator variant={isCollapsed ? 'icon' : 'card'} />
				</div>
			</aside>
		</>
	)
}

export default SidebarMenu
