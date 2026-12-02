import type { ApiVocabularyItem } from '../api/vocabulary'
import { downloadBlob } from '../utils/file'

const BYTE_ORDER_MARK = '﻿'

const toCsvCell = (value: string) => {
	const safe = /^[=+\-@]/.test(value) ? `'${value}` : value
	return `"${safe.replace(/"/g, '""')}"`
}

export const downloadVocabularyCsv = (items: ApiVocabularyItem[]) => {
	const rows = [
		['Word', 'Example', 'Language', 'Book', 'Added'],
		...items.map((item) => [
			item.word,
			item.usageExample,
			item.language,
			item.bookTitle ?? '',
			item.createdAt.slice(0, 10),
		]),
	]
	const csv = rows.map((row) => row.map(toCsvCell).join(',')).join('\r\n')
	downloadBlob(
		new Blob([BYTE_ORDER_MARK, csv], { type: 'text/csv;charset=utf-8' }),
		'vocabulary.csv',
	)
}
