interface WordTitleProps {
	word: string
	language: string
}

const WordHighlight = ({ word, language }: WordTitleProps) => (
	<span
		lang={language}
		className="bg-[length:calc(100cqw+1.5rem)_100%] bg-linear-90 bg-no-repeat from-word-backdrop-from via-word-backdrop-via to-word-backdrop-to box-decoration-clone px-3 py-1 rounded-xl break-words hyphens-auto"
	>
		{word}
	</span>
)

const WordTitle = ({ word, language }: WordTitleProps) => (
	<div className="@container flex-1 min-w-0">
		<h3 className="font-headline font-bold text-ink text-xl/10 sm:text-2xl/12">
			<WordHighlight word={word} language={language} />
		</h3>
	</div>
)

WordTitle.Highlight = WordHighlight

export default WordTitle
