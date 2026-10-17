import React from 'react'
import { getLanguageName } from '../../../../../handlers/languageHandlers'
import Label from '../../../../Elements/Label/Label'
import Title from '../../../../Title/Title'

interface WordHeaderProps {
	word: string
	language: string
}

const WordHeader: React.FC<WordHeaderProps> = ({ word, language }) => (
	<>
		<Title titleType="h4" classNames="mb-2">
			{word}
		</Title>
		<Label labelType="language" classNames="mb-6">
			{getLanguageName(language, [language])}
		</Label>
	</>
)

export default WordHeader
