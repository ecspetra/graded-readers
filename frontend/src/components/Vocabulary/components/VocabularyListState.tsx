import React from 'react'
import { getVocabularyEmptyConfig } from '../../Books/model/emptyListsConfig'
import VocabularyIcon from '../../Elements/SVGElements/VocabularyIcon'
import ListState from '../../Lists/ListState/ListState'
import Title from '../../Title/Title'

interface VocabularyListStateProps {
	isLoading: boolean
	isEmpty: boolean
	isFiltered: boolean
	children: React.ReactNode
	listTotal: string
	classNames?: string
	isCompactLayout?: boolean
}

const VocabularyListState: React.FC<VocabularyListStateProps> = ({
	isLoading,
	isEmpty,
	isFiltered,
	children,
	listTotal,
	classNames = '',
	isCompactLayout,
}) => {
	const emptyConfig = getVocabularyEmptyConfig(isFiltered)

	return (
		<div className={`flex flex-col flex-1 h-full ${classNames}`}>
			{isCompactLayout && (
				<span className="flex justify-between items-center gap-2 mb-4">
					<span className="flex justify-start items-center gap-2">
						<VocabularyIcon classNames="size-5" />
						<Title titleType="h5">Saved Vocabulary</Title>
					</span>
					<span className="font-medium text-text_secondary_color text-sm">{listTotal}</span>
				</span>
			)}
			<ListState
				isLoading={isLoading}
				isEmpty={isEmpty}
				emptyConfig={emptyConfig}
				isCompactLayout={isCompactLayout}
			>
				{children}
			</ListState>
		</div>
	)
}

export default VocabularyListState
