import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Слова, сохранённые старыми версиями приложения в браузере. Теперь словарь
// хранится на сервере: такие слова один раз отправляются туда (useSyncLegacyVocabulary)
export interface LegacyWord {
	bookId: string
	word: string
	sentence: string
}

// Источник текста в прогрессе: id версии или ORIGINAL_TEXT_SOURCE для оригинала книги
export const ORIGINAL_TEXT_SOURCE = 'original'

// Позиция в одном тексте книги (оригинале или версии)
export interface SourcePosition {
	// Доля прочитанного текста, 0..1
	progress: number
	page: number
}

export interface BookData {
	// Доля прочитанного в тексте, открытом последним, 0..1
	progress: number
	// Номер текущей страницы, с 1. Страницы собирает бэкенд по ровно N слов,
	// поэтому номер не зависит от размера шрифта и устройства.
	page: number
	// Из какого текста позиция: у оригинала и у каждой версии свои блоки
	source: string
	// Позиция в каждом открытом тексте: ключ — id версии или ORIGINAL_TEXT_SOURCE
	positions: Record<string, SourcePosition>
}

export interface ReaderPosition {
	progress: number
	page: number
	source: string
}

// Номер страницы в читалке нужен шапке, но зависит от шрифта и не сохраняется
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

// Совместимость с данными старых версий приложения: позиция в другом формате
// (currentPage, blockIndex) сбрасывается, слова переносятся в pendingWords (см. migrate)

export const getBookData = (
	progressMap: Record<string, Partial<BookData>>,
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
		// Старые данные хранили одну позицию — считаем её позицией последнего текста
		positions: saved.positions ?? { [source]: { progress, page } },
	}
}

export const getSourcePosition = (bookData: BookData, source: string): SourcePosition =>
	bookData.positions[source] ?? EMPTY_SOURCE_POSITION

interface ReaderState {
	userId: string | null

	currentBookId: string | null
	progressMap: Record<string, BookData>
	pageInfo: ReaderPageInfo | null
	pendingWords: LegacyWord[]

	isReading: boolean
	sessionStart: number | null

	openBook: (bookId: string) => void
	setPosition: (bookId: string, position: ReaderPosition) => void
	setPageInfo: (pageInfo: ReaderPageInfo | null) => void
	clearPendingWords: () => void

	startSession: () => void
	stopSession: () => void
	resetBook: (bookId: string) => void

	isVocabularyOpen: boolean
	openVocabulary: () => void
	closeVocabulary: () => void
	toggleVocabulary: () => void

	setUserId: (userId: string | null) => void
}

export const useReaderStore = create<ReaderState>()(
	persist(
		(set, get) => ({
			userId: null,

			currentBookId: null,
			progressMap: {},
			pageInfo: null,
			pendingWords: [],

			isReading: false,
			sessionStart: null,

			setUserId: (userId) => {
				const prevUserId = get().userId

				// Пока что просто очищаем локальные данные при смене пользователя
				// (в будущем здесь можно будет делать merge с сервером)
				if (prevUserId && userId && prevUserId !== userId) {
					set({
						progressMap: {},
						currentBookId: null,
						pendingWords: [],
					})
				}

				set({ userId })
			},

			openBook: (bookId) => {
				set({ currentBookId: bookId })

				const { progressMap } = get()
				if (!progressMap[bookId]) {
					set({ progressMap: { ...progressMap, [bookId]: EMPTY_BOOK_DATA } })
				}
			},

			setPosition: (bookId, position) => {
				const { progressMap } = get()
				const saved = getBookData(progressMap, bookId)
				set({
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
				})
			},

			setPageInfo: (pageInfo) => set({ pageInfo }),

			clearPendingWords: () => set({ pendingWords: [] }),

			startSession: () => {
				if (!get().isReading) {
					set({ isReading: true, sessionStart: Date.now() })
				}
			},

			stopSession: () => {
				const { sessionStart, isReading } = get()

				if (isReading && sessionStart) {
					set({
						isReading: false,
						sessionStart: null,
					})
				}
			},

			resetBook: (bookId) => {
				const { progressMap } = get()
				set({ progressMap: { ...progressMap, [bookId]: EMPTY_BOOK_DATA } })
			},

			isVocabularyOpen: false,
			openVocabulary: () => set({ isVocabularyOpen: true }),
			closeVocabulary: () => set({ isVocabularyOpen: false }),
			toggleVocabulary: () => set((s) => ({ isVocabularyOpen: !s.isVocabularyOpen })),
		}),
		{
			name: 'reader-storage',
			version: 1,

			// пока просто сохраняем прогресс книг
			partialize: (state) => ({
				progressMap: state.progressMap,
				userId: state.userId,
				pendingWords: state.pendingWords,
			}),

			// v0 -> v1: слова лежали в progressMap[bookId].newWords (строками или
			// объектами). Переносим их в pendingWords, чтобы отправить на сервер
			migrate: (persisted, version) => {
				const state = (persisted ?? {}) as {
					progressMap?: Record<string, { newWords?: Array<string | { word: string; sentence?: string }> }>
				}
				if (version >= 1 || !state.progressMap) return persisted as ReaderState

				const pendingWords: LegacyWord[] = []
				const progressMap: Record<string, unknown> = {}
				Object.entries(state.progressMap).forEach(([bookId, { newWords = [], ...rest }]) => {
					newWords.forEach((w) =>
						pendingWords.push(
							typeof w === 'string'
								? { bookId, word: w, sentence: '' }
								: { bookId, word: w.word, sentence: w.sentence ?? '' },
						),
					)
					progressMap[bookId] = rest
				})
				return { ...state, progressMap, pendingWords } as unknown as ReaderState
			},
		},
	),
)
