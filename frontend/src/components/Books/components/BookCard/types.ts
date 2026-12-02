import type { ReactNode } from 'react'
import type { BookListItem } from '../../../../types/book'

export interface BookCardLayoutProps {
	book: BookListItem
	isShowLevelBadge?: boolean
	fromList?: string | null
	children?: ReactNode
}
