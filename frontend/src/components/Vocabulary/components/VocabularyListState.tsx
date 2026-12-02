import type { ReactNode } from 'react'
import { cn } from '../../../lib/cn'
import { getVocabularyEmptyConfig } from '../../Books/model/emptyListsConfig'
import VocabularyIcon from '../../Elements/SVGElements/VocabularyIcon'
import ListHeader from '../../Lists/ListHeader/ListHeader'
import ListState, { type ListVariant } from '../../Lists/ListState/ListState'

interface VocabularyListStateProps {
	isLoading: boolean
	isEmpty: boolean
	isFiltered: boolean
	children: ReactNode
	listTotal: string
	className?: string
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
	className,
	variant,
	isGuest = false,
	onLoginClick,
}: VocabularyListStateProps) => (
	<div className={cn('flex flex-col flex-1 h-full', className)}>
		{variant === 'card' && (
			<ListHeader
				title="Saved Vocabulary"
				icon={<VocabularyIcon className="size-5" />}
				total={listTotal}
			/>
		)}
		<ListState
			isLoading={isLoading}
			isEmpty={isEmpty}
			emptyConfig={getVocabularyEmptyConfig(isFiltered, isGuest)}
			onEmptyButtonClick={onLoginClick}
			variant={variant}
		>
			{children}
		</ListState>
	</div>
)

export default VocabularyListState
