import { type ApiVocabularyItem } from '../api/vocabulary'

// Значение ячейки CSV: кавычки удваиваются, формулы в Excel не выполняются
const csvCell = (value: string) => {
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
	const csv = rows.map((row) => row.map(csvCell).join(',')).join('\r\n')
	// BOM: Excel иначе открывает UTF-8 как ANSI
	const blob = new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8' })
	const url = URL.createObjectURL(blob)
	const link = document.createElement('a')
	link.href = url
	link.download = 'vocabulary.csv'
	link.click()
	URL.revokeObjectURL(url)
}
