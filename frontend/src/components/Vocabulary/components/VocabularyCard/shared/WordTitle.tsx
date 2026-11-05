import React from 'react'

interface WordTitleProps {
	word: string
	language: string
}

// Подложка как на странице книги: градиент растянут на ширину заголовка, каждая строка со своей подложкой
const WordTitle: React.FC<WordTitleProps> = ({ word, language }) => (
	<div className="@container flex-1 min-w-0">
		<h4 className="font-headline font-bold text-ink text-2xl/12">
			<span
				lang={language}
				className="bg-linear-90 from-word-backdrop-from via-word-backdrop-via to-word-backdrop-to bg-no-repeat [background-size:calc(100cqw+1.5rem)_100%] px-3 py-1 rounded-xl box-decoration-clone hyphens-auto break-words"
			>
				{word}
			</span>
		</h4>
	</div>
)

export default WordTitle
