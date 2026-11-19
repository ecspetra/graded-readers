import React from 'react'
import { highlightWordInSentence } from '../../../../../handlers/vocabularyHandlers'
import { type VocabularyListItem } from '../../../model/types'
import RemoveWordButton from '../shared/RemoveWordButton'
import WordSource from '../shared/WordSource'
import Title from '../../../../Title/Title.tsx'

interface VocabularyCardInCompactGridProps {
	word: VocabularyListItem
	onRemove: (id: string) => void
	showLanguage?: boolean
}

const VocabularyCardInCompactGrid: React.FC<VocabularyCardInCompactGridProps> = ({
	word,
	onRemove,
	showLanguage = true,
}) => (
	<li className="group flex flex-col bg-card shadow-card p-5 border border-line rounded-3xl">
		<div className="flex justify-between items-center gap-4 mb-4">
			{/* Градиент растянут на ширину заголовка, а не каждой строки: при переносе цвета совпадают по горизонтали */}
			<Title titleType="h4" classNames="@container flex-1 min-w-0 text-ink leading-[150%]">
				<span
					lang={word.language}
					className="bg-linear-90 bg-no-repeat [background-size:calc(100cqw+1.5rem)_100%] from-word-backdrop-from via-word-backdrop-via to-word-backdrop-to px-3 py-1 rounded-xl box-decoration-clone hyphens-auto break-words"
				>
					{word.word}
				</span>
			</Title>
			<RemoveWordButton
				word={word.word}
				onClick={() => onRemove(word.id)}
				classNames="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity duration-300"
			/>
		</div>
		{word.sentence ? (
			<p className="text-[15px] text-ink-soft leading-relaxed">
				“{highlightWordInSentence(word.sentence, word.word)}”
			</p>
		) : null}
		{/* На странице книги язык и книга известны, в общем словаре — нет */}
		{showLanguage && (
			<WordSource
				language={word.language}
				bookName={word.bookName}
				isStacked
				classNames="mt-auto pt-4"
			/>
		)}
	</li>
)

export default VocabularyCardInCompactGrid
