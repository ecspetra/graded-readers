import type { ComponentType } from 'react'
import { ROUTES } from '../../constants/routes'
import { BOOKS_LISTS, type BOOKS_LIST_TYPES } from '../../types/book'
import CurrentlyReadingIcon from '../Elements/SVGElements/CurrentlyReadingIcon'
import FavoritesIcon from '../Elements/SVGElements/FavoritesIcon'
import FinishedBooksIcon from '../Elements/SVGElements/FinishedBooksIcon'
import MagicIcon from '../Elements/SVGElements/MagicIcon'
import MyBooksIcon from '../Elements/SVGElements/MyBooksIcon'
import ProfileIcon from '../Elements/SVGElements/ProfileIcon'
import PublicLibraryIcon from '../Elements/SVGElements/PublicLibraryIcon'
import type { IconProps } from '../Elements/SVGElements/types'
import VocabularyIcon from '../Elements/SVGElements/VocabularyIcon'

export interface SidebarItem {
	key: string
	title: string
	route: string
	href: string
	list?: BOOKS_LIST_TYPES
	Icon: ComponentType<IconProps>
}

interface SidebarGroup {
	label: string
	items: SidebarItem[]
}

const LIBRARY_ICONS: Record<BOOKS_LIST_TYPES, ComponentType<IconProps>> = {
	public_library: PublicLibraryIcon,
	my_books: MyBooksIcon,
	currently_reading: CurrentlyReadingIcon,
	finished: FinishedBooksIcon,
	favorites: FavoritesIcon,
}

const libraryItem = (list: BOOKS_LIST_TYPES): SidebarItem => ({
	key: list,
	title: BOOKS_LISTS[list].label,
	route: ROUTES.LIBRARY,
	href: `${ROUTES.LIBRARY}?list=${list}`,
	list,
	Icon: LIBRARY_ICONS[list],
})

const routeItem = (
	key: string,
	title: string,
	route: string,
	Icon: ComponentType<IconProps>,
): SidebarItem => ({ key, title, route, href: route, Icon })

export const SIDEBAR_GROUPS: SidebarGroup[] = [
	{
		label: 'Library',
		items: (Object.keys(BOOKS_LISTS) as BOOKS_LIST_TYPES[]).map(libraryItem),
	},
	{
		label: 'Tools',
		items: [
			routeItem('vocabulary', 'Vocabulary', ROUTES.VOCABULARY, VocabularyIcon),
			routeItem('convert_book', 'Convert Book', ROUTES.ADD_BOOK, MagicIcon),
		],
	},
	{
		label: 'Account',
		items: [routeItem('profile', 'Profile', ROUTES.PROFILE, ProfileIcon)],
	},
]
