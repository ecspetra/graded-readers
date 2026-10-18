import React from 'react'
import { type EmptyListConfig } from '../../Books/model/emptyListsConfig'
import Loader from '../../Elements/SVGElements/Loader'
import EmptyList from '../EmptyList/EmptyList'

export type ListVariant = 'fullSize' | 'card'

interface ListStateProps {
	isLoading: boolean
	isEmpty: boolean
	emptyConfig: EmptyListConfig
	variant?: ListVariant
	children: React.ReactNode
}

const ListState: React.FC<ListStateProps> = ({
	isLoading,
	isEmpty,
	emptyConfig,
	variant = 'fullSize',
	children,
}) => {
	const isCard = variant === 'card'

	if (isLoading) {
		const loader = <Loader classNames="flex-1" />
		return isCard ? <div className="p-6 card">{loader}</div> : loader
	}
	if (isEmpty) return <EmptyList layout={isCard ? 'compact' : 'large'} {...emptyConfig} />

	return <>{children}</>
}

export default ListState
