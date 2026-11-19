import { ORIGINAL_TEXT_SOURCE } from '../store/useReaderStore'
import { type BookTextSource } from '../types/book'

export const resolveReaderSource = (
	bookId: string,
	versionParam: string | null,
	savedSource: string | undefined,
): BookTextSource => {
	const sourceKey = versionParam ?? savedSource ?? ORIGINAL_TEXT_SOURCE
	return { bookId, versionId: sourceKey === ORIGINAL_TEXT_SOURCE ? null : sourceKey }
}

export const getSourceKey = (source: BookTextSource) => source.versionId ?? ORIGINAL_TEXT_SOURCE
