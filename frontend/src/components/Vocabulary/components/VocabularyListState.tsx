import type { ReactNode } from 'react'
import { getVocabularyEmptyConfig } from '../../Books/model/emptyListsConfig'
import VocabularyIcon from '../../Elements/SVGElements/VocabularyIcon'
import ListState, { type ListVariant } from '../../Lists/ListState/ListState'
import Title from '../../Title/Title'

interface VocabularyListStateProps {
	isLoading: boolean
	isEmpty: boolean
	isFiltered: boolean
	children: ReactNode
	listTotal: string
	classNames?: string
	variant?: ListVariant
	isGuest?: boolean
	onLoginClick?: () => void
}

const VocabularyListState = ({
	isLoading,
	isEmpty,
	isFiltered,
	children,
	listTotal,
	classNames = '',
	variant,
	isGuest = false,
	onLoginClick,
}: VocabularyListStateProps) => {
	const emptyConfig = {
		...getVocabularyEmptyConfig(isFiltered, isGuest),
		onButtonClick: onLoginClick,
	}

	return (
		<div className={`flex flex-col flex-1 h-full ${classNames}`}>
			{variant === 'card' && (
				<span className="flex justify-between items-center gap-2 mb-4">
					<span className="flex items-center gap-2">
						<VocabularyIcon classNames="size-5" />
						<Title titleType="h5">Saved Vocabulary</Title>
					</span>
					{listTotal && <span className="font-medium text-ink-muted text-sm">{listTotal}</span>}
				</span>
			)}
			<ListState
				isLoading={isLoading}
				isEmpty={isEmpty}
				emptyConfig={emptyConfig}
				variant={variant}
			>
				{children}
			</ListState>
		</div>
	)
}

export default VocabularyListState
