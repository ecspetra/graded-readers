import type { ReactNode } from 'react'
import type { EmptyListConfig } from '../../Books/model/emptyListsConfig'
import PageLoader from '../../Elements/SVGElements/PageLoader'
import EmptyList from '../EmptyList/EmptyList'

export type ListVariant = 'fullSize' | 'card'

interface ListStateProps {
	isLoading: boolean
	isEmpty: boolean
	emptyConfig: EmptyListConfig
	onEmptyButtonClick?: () => void
	variant?: ListVariant
	children: ReactNode
}

const ListState = ({
	isLoading,
	isEmpty,
	emptyConfig,
	onEmptyButtonClick,
	variant = 'fullSize',
	children,
}: ListStateProps) => {
	const isCard = variant === 'card'

	if (isLoading) {
		return isCard ? (
			<div className="p-6 card">
				<PageLoader />
			</div>
		) : (
			<PageLoader />
		)
	}

	if (isEmpty) {
		return <EmptyList {...emptyConfig} isCompact={isCard} onButtonClick={onEmptyButtonClick} />
	}

	return children
}

export default ListState
