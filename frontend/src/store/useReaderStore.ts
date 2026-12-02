import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const ORIGINAL_TEXT_SOURCE = 'original'

export interface LegacyWord {
	bookId: string
	word: string
	sentence: string
}

export interface SourcePosition {
	progress: number
	page: number
}

export interface ReaderPosition extends SourcePosition {
	source: string
}

export interface BookData extends ReaderPosition {
	positions: Record<string, SourcePosition>
}

export interface ReaderPageInfo {
	bookId: string
	currentPage: number
	totalPages: number
}

export const EMPTY_BOOK_DATA: BookData = {
	progress: 0,
	page: 1,
	source: ORIGINAL_TEXT_SOURCE,
	positions: {},
}

const EMPTY_SOURCE_POSITION: SourcePosition = { progress: 0, page: 1 }

export const getBookData = (
	progressMap: Record<string, Partial<BookData> | undefined>,
	bookId: string,
): BookData => {
	const saved = progressMap[bookId]
	if (!saved) return EMPTY_BOOK_DATA
	const progress = saved.progress ?? 0
	const page = saved.page ?? 1
	const source = saved.source ?? ORIGINAL_TEXT_SOURCE
	return {
		progress,
		page,
		source,
		positions: saved.positions ?? { [source]: { progress, page } },
	}
}

export const getSourcePosition = (bookData: BookData, source: string): SourcePosition =>
	bookData.positions[source] ?? EMPTY_SOURCE_POSITION

interface ReaderState {
	userId: string | null
	progressMap: Record<string, BookData>
	pageInfo: ReaderPageInfo | null
	pendingWords: LegacyWord[]
	isVocabularyOpen: boolean
	setUserId: (userId: string | null) => void
	setPosition: (bookId: string, position: ReaderPosition) => void
	setPageInfo: (pageInfo: ReaderPageInfo | null) => void
	clearPendingWords: () => void
	setVocabularyOpen: (isOpen: boolean) => void
}

interface LegacyPersistedState {
	progressMap?: Record<string, { newWords?: (string | { word: string; sentence?: string })[] }>
}

const migrateLegacyWords = (persisted: unknown) => {
	const state = (persisted ?? {}) as LegacyPersistedState
	if (!state.progressMap) return persisted as ReaderState

	const pendingWords: LegacyWord[] = []
	const progressMap: Record<string, unknown> = {}
	for (const [bookId, { newWords = [], ...rest }] of Object.entries(state.progressMap)) {
		for (const word of newWords) {
			pendingWords.push(
				typeof word === 'string'
					? { bookId, word, sentence: '' }
					: { bookId, word: word.word, sentence: word.sentence ?? '' },
			)
		}
		progressMap[bookId] = rest
	}
	return { ...state, progressMap, pendingWords } as unknown as ReaderState
}

export const useReaderStore = create<ReaderState>()(
	persist(
		(set, get) => ({
			userId: null,
			progressMap: {},
			pageInfo: null,
			pendingWords: [],
			isVocabularyOpen: false,

			setUserId: (userId) => {
				const previousUserId = get().userId
				if (previousUserId && userId && previousUserId !== userId) {
					set({ progressMap: {}, pendingWords: [] })
				}
				set({ userId })
			},

			setPosition: (bookId, position) =>
				set(({ progressMap }) => {
					const saved = getBookData(progressMap, bookId)
					return {
						progressMap: {
							...progressMap,
							[bookId]: {
								...saved,
								...position,
								positions: {
									...saved.positions,
									[position.source]: { progress: position.progress, page: position.page },
								},
							},
						},
					}
				}),

			setPageInfo: (pageInfo) => set({ pageInfo }),

			clearPendingWords: () => set({ pendingWords: [] }),

			setVocabularyOpen: (isVocabularyOpen) => set({ isVocabularyOpen }),
		}),
		{
			name: 'reader-storage',
			version: 1,
			partialize: ({ progressMap, userId, pendingWords }) => ({
				progressMap,
				userId,
				pendingWords,
			}),
			migrate: (persisted, version) =>
				version >= 1 ? (persisted as ReaderState) : migrateLegacyWords(persisted),
		},
	),
)
