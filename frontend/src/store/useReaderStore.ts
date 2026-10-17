import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Word {
	word: string
	sentence: string
}

export interface BookData {
	progress: number
	currentPage: number
	newWords: Word[]
}

// Handles backward-compat with persisted string[] from older versions
const normalizeWords = (words: Array<Word | string>): Word[] =>
	words.map((w) => (typeof w === 'string' ? { word: w, sentence: '' } : w))

interface ReaderState {
	userId: string | null

	currentBookId: string | null
	progressMap: Record<string, BookData>

	isReading: boolean
	sessionStart: number | null

	openBook: (bookId: string) => Promise<void>
	setProgress: (bookId: string, progress: number, page: number) => void
	addWord: (bookId: string, word: string, sentence?: string) => void
	removeWord: (bookId: string, word: string) => void

	startSession: () => void
	stopSession: () => void
	resetBook: (bookId: string) => void

	isVocabularyOpen: boolean
	openVocabulary: () => void
	closeVocabulary: () => void
	toggleVocabulary: () => void

	setUserId: (userId: string) => void
}

export const useReaderStore = create<ReaderState>()(
	persist(
		(set, get) => ({
			userId: null,

			currentBookId: null,
			progressMap: {},

			isReading: false,
			sessionStart: null,

			setUserId: (userId) => {
				const prevUserId = get().userId

				// Пока что просто очищаем локальные данные при смене пользователя
				// (в будущем здесь можно будет делать merge с сервером)
				if (prevUserId && prevUserId !== userId) {
					set({
						progressMap: {},
						currentBookId: null,
					})
				}

				set({ userId })
			},

			openBook: async (bookId: string) => {
				set({ currentBookId: bookId })

				const { progressMap } = get()

				if (!progressMap[bookId]) {
					set({
						progressMap: {
							...progressMap,
							[bookId]: {
								progress: 0,
								currentPage: 0,
								newWords: [],
							},
						},
					})
				}
			},

			setProgress: (bookId, progress, page) => {
				const { progressMap } = get()

				const current = progressMap[bookId] || {
					progress: 0,
					currentPage: 0,
					newWords: [],
				}

				set({
					progressMap: {
						...progressMap,
						[bookId]: {
							...current,
							progress,
							currentPage: page,
						},
					},
				})
			},

			addWord: (bookId, word, sentence = '') => {
				const { progressMap } = get()

				const capitalizedWord = word.charAt(0).toUpperCase() + word.slice(1)

				const current = progressMap[bookId]
				if (!current) return

				const words = normalizeWords(current.newWords)
				if (words.some((e) => e.word === capitalizedWord)) return

				set({
					progressMap: {
						...progressMap,
						[bookId]: {
							...current,
							newWords: [...words, { word: capitalizedWord, sentence }],
						},
					},
				})
			},

			removeWord: (bookId, word) => {
				const { progressMap } = get()

				const current = progressMap[bookId]
				if (!current) return

				const words = normalizeWords(current.newWords)
				set({
					progressMap: {
						...progressMap,
						[bookId]: {
							...current,
							newWords: words.filter((e) => e.word !== word),
						},
					},
				})
			},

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

				set({
					progressMap: {
						...progressMap,
						[bookId]: {
							progress: 0,
							currentPage: 0,
							newWords: [],
						},
					},
				})
			},

			isVocabularyOpen: false,
			openVocabulary: () => set({ isVocabularyOpen: true }),
			closeVocabulary: () => set({ isVocabularyOpen: false }),
			toggleVocabulary: () => set((s) => ({ isVocabularyOpen: !s.isVocabularyOpen })),
		}),
		{
			name: 'reader-storage',

			// пока просто сохраняем прогресс книг
			partialize: (state) => ({
				progressMap: state.progressMap,
				userId: state.userId,
			}),
		},
	),
)
