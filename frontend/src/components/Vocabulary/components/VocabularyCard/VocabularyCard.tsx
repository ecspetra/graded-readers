import { cn } from '../../../../lib/cn'
import Title from '../../../Title/Title'
import type { VocabularyListItem, VocabularyListLayout } from '../../model/types'
import HighlightedSentence from '../HighlightedSentence'
import RemoveWordButton from './shared/RemoveWordButton'
import WordSource from './shared/WordSource'
import WordTitle from './shared/WordTitle'

interface VocabularyCardProps {
	word: VocabularyListItem
	onRemove: (id: string) => void
	layout: VocabularyListLayout
	showLanguage?: boolean
}

const VocabularyCard = ({ word, onRemove, layout, showLanguage = true }: VocabularyCardProps) => {
	const isCompact = layout === 'compactGrid'
	const isList = layout === 'verticalList'
	const handleRemove = () => onRemove(word.id)

	return (
		<li
			className={cn(
				'group flex flex-col p-5 sm:p-6',
				isCompact ? 'bg-card shadow-card border border-line rounded-3xl' : 'card',
			)}
		>
			<div
				className={cn(
					'flex justify-between gap-3 sm:gap-4',
					isCompact ? 'items-center mb-4' : 'items-start',
				)}
			>
				{isCompact ? (
					<Title titleType="h4" as="h3" className="@container flex-1 min-w-0 leading-[150%]">
						<WordTitle.Highlight word={word.word} language={word.language} />
					</Title>
				) : (
					<WordTitle word={word.word} language={word.language} />
				)}
				<RemoveWordButton
					word={word.word}
					onClick={handleRemove}
					className={cn(
						isCompact &&
							'[@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-300',
					)}
				>
					{isList ? <span className="max-sm:sr-only">Remove</span> : undefined}
				</RemoveWordButton>
			</div>
			{word.sentence && (
				<p
					className={cn(
						'text-ink-soft leading-relaxed',
						isCompact ? 'text-[15px]' : 'mt-2',
						isList ? 'max-w-[70ch]' : !isCompact && 'mb-5',
					)}
				>
					“<HighlightedSentence sentence={word.sentence} word={word.word} />”
				</p>
			)}
			{showLanguage && (
				<WordSource
					language={word.language}
					bookName={word.bookName}
					isStacked={!isList}
					className={isList ? 'mt-5' : 'mt-auto pt-4'}
				/>
			)}
		</li>
	)
}

export default VocabularyCard
