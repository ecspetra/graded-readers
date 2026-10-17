import React from 'react'
import { type EmptyListConfig } from '../../Books/model/emptyListsConfig'
import Loader from '../../Elements/SVGElements/Loader'
import EmptyList from '../EmptyList/EmptyList'

interface ListStateProps {
	isLoading: boolean
	isEmpty: boolean
	emptyConfig: EmptyListConfig
	isCompactLayout?: boolean
	children: React.ReactNode
}

const ListState: React.FC<ListStateProps> = ({
	isLoading,
	isEmpty,
	emptyConfig,
	isCompactLayout,
	children,
}) => {
	if (isLoading) {
		return isCompactLayout ? (
			<div className="p-6 card">
				<Loader classNames="flex-1" />
			</div>
		) : (
			<Loader classNames="flex-1" />
		)
	}
	if (isEmpty) return <EmptyList layout={isCompactLayout ? 'compact' : 'large'} {...emptyConfig} />

	return <>{children}</>
}

export default ListState
