import { type BookData } from '../store/useReaderStore'
import { type LANGUAGE_LEVEL_KEY } from '../config/languageLevelFilters'
import { type Notification } from '../types/notification'
import {
	type ApiBook,
	type ApiBookDetail,
	type BookAuthor,
	type BookCover,
	type BookTag,
	type GradedVersion,
} from '../types/book'

import coverAliceInWonderland from '../assets/covers/alice-in-wonderland.svg'
import coverStudyInScarlet from '../assets/covers/study-in-scarlet.svg'
import coverGreatGatsby from '../assets/covers/great-gatsby.svg'
import coverPrideAndPrejudice from '../assets/covers/pride-and-prejudice.svg'
import coverFrankenstein from '../assets/covers/frankenstein.svg'
import coverDracula from '../assets/covers/dracula.svg'
import coverDorianGray from '../assets/covers/dorian-gray.svg'
import coverHuckleberryFinn from '../assets/covers/huckleberry-finn.svg'
import coverMobyDick from '../assets/covers/moby-dick.svg'

// Portfolio screenshot mode: every *Api function in src/api routes through here
// instead of hitting the (unfinished) backend, so the app is fully browsable
// and screenshot-ready offline. Flip to false to go back to the real API.
export const DEMO_MODE = true

export const demoDelay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms))

const author = (id: number, name: string): BookAuthor => ({ id, name })
const tag = (id: number, name: string): BookTag => ({ id, name })

const makeCover = (url: string, fileName: string): BookCover => ({
	url,
	fileName,
	mimeType: 'image/png',
	size: 248_000,
	sizeFormatted: '242 KB',
})

const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString()

type MockVersionSeed = {
	level: LANGUAGE_LEVEL_KEY
	language: string
	status: GradedVersion['status']
	progress: number
}

interface MockBookSeed {
	id: number
	title: string
	author: string
	language: string
	genres: string[]
	coverUrl: string
	description: string
	publisher: string
	publishDate: string
	copyright: string
	createdAt: string
	readingTime: string
	versions: MockVersionSeed[]
}

// Public-domain classics only — every title here is old enough (and every
// author long enough deceased) that the underlying text is free to reuse.
const MOCK_BOOK_SEEDS: MockBookSeed[] = [
	{
		id: 1,
		title: "Alice's Adventures in Wonderland",
		author: 'Lewis Carroll',
		language: 'en',
		genres: ['Fantasy', 'Family'],
		coverUrl: coverAliceInWonderland,
		description:
			'A bored young girl follows a waistcoat-wearing rabbit down a hole into a nonsensical underground world full of riddles, tea parties, and a bad-tempered queen.',
		publisher: 'Macmillan',
		publishDate: '1865',
		copyright: 'Public domain',
		createdAt: daysAgo(0),
		readingTime: '2h 30m',
		versions: [
			{ level: 'A1', language: 'en', status: 'done', progress: 100 },
			{ level: 'A2', language: 'en', status: 'done', progress: 100 },
		],
	},
	{
		id: 2,
		title: 'A Study in Scarlet',
		author: 'Arthur Conan Doyle',
		language: 'en',
		genres: ['Mystery'],
		coverUrl: coverStudyInScarlet,
		description:
			"A wounded army doctor moves in with an eccentric new roommate and finds himself drawn into London's first Sherlock Holmes investigation.",
		publisher: 'Ward Lock & Co',
		publishDate: '1887',
		copyright: 'Public domain',
		createdAt: daysAgo(1),
		readingTime: '2h 05m',
		versions: [{ level: 'B1', language: 'en', status: 'done', progress: 100 }],
	},
	{
		id: 3,
		title: 'The Great Gatsby',
		author: 'F. Scott Fitzgerald',
		language: 'en',
		genres: ['Classic', 'Drama'],
		coverUrl: coverGreatGatsby,
		description:
			'A mysterious millionaire throws lavish parties on Long Island in pursuit of a love he lost years before, in this portrait of the Jazz Age and the American Dream.',
		publisher: "Charles Scribner's Sons",
		publishDate: '1925',
		copyright: 'Public domain',
		createdAt: daysAgo(3),
		readingTime: '3h 20m',
		versions: [
			{ level: 'B1', language: 'en', status: 'done', progress: 100 },
			{ level: 'A2', language: 'en', status: 'done', progress: 100 },
			{ level: 'B1', language: 'es', status: 'done', progress: 100 },
		],
	},
	{
		id: 4,
		title: 'Pride and Prejudice',
		author: 'Jane Austen',
		language: 'en',
		genres: ['Romance', 'Comedy'],
		coverUrl: coverPrideAndPrejudice,
		description:
			'Elizabeth Bennet navigates manners, morality, and misunderstandings with the proud Mr. Darcy in one of the most beloved romances in English literature.',
		publisher: 'T. Egerton, Whitehall',
		publishDate: '1813',
		copyright: 'Public domain',
		createdAt: daysAgo(7),
		readingTime: '5h 45m',
		versions: [
			{ level: 'B2', language: 'en', status: 'done', progress: 100 },
			{ level: 'B1', language: 'en', status: 'done', progress: 100 },
		],
	},
	{
		id: 5,
		title: 'Frankenstein',
		author: 'Mary Shelley',
		language: 'en',
		genres: ['Horror', 'Sci-Fi'],
		coverUrl: coverFrankenstein,
		description:
			'A scientist obsessed with conquering death assembles and animates a creature — then abandons it, setting off a tragedy that consumes them both.',
		publisher: 'Lackington, Hughes, Harding, Mavor & Jones',
		publishDate: '1818',
		copyright: 'Public domain',
		createdAt: daysAgo(10),
		readingTime: '4h 45m',
		versions: [{ level: 'C1', language: 'en', status: 'done', progress: 100 }],
	},
	{
		id: 6,
		title: 'Dracula',
		author: 'Bram Stoker',
		language: 'en',
		genres: ['Horror', 'Mystery'],
		coverUrl: coverDracula,
		description:
			"A young solicitor's visit to a remote Transylvanian castle unleashes a centuries-old vampire's journey to England, told through letters, diaries, and newspaper clippings.",
		publisher: 'Archibald Constable and Company',
		publishDate: '1897',
		copyright: 'Public domain',
		createdAt: daysAgo(14),
		readingTime: '7h 15m',
		versions: [{ level: 'C1', language: 'en', status: 'done', progress: 100 }],
	},
	{
		id: 7,
		title: 'The Picture of Dorian Gray',
		author: 'Oscar Wilde',
		language: 'en',
		genres: ['Drama', 'Horror'],
		coverUrl: coverDorianGray,
		description:
			'A young man stays forever young while a portrait of him ages and rots with every one of his sins — a study in beauty, vanity, and moral decay.',
		publisher: 'Ward, Lock and Company',
		publishDate: '1890',
		copyright: 'Public domain',
		createdAt: daysAgo(18),
		readingTime: '4h 20m',
		versions: [
			{ level: 'B2', language: 'en', status: 'done', progress: 100 },
			{ level: 'B1', language: 'en', status: 'done', progress: 100 },
		],
	},
	{
		id: 8,
		title: 'The Adventures of Huckleberry Finn',
		author: 'Mark Twain',
		language: 'en',
		genres: ['Adventure', 'Comedy'],
		coverUrl: coverHuckleberryFinn,
		description:
			'A boy and an escaped slave raft down the Mississippi together, chasing freedom and running from the small-minded world along the riverbanks.',
		publisher: 'Chatto & Windus',
		publishDate: '1884',
		copyright: 'Public domain',
		createdAt: daysAgo(21),
		readingTime: '5h 10m',
		versions: [
			{ level: 'B1', language: 'en', status: 'done', progress: 100 },
			{ level: 'A2', language: 'en', status: 'done', progress: 100 },
		],
	},
	{
		id: 9,
		title: 'Moby-Dick',
		author: 'Herman Melville',
		language: 'en',
		genres: ['Adventure', 'Drama'],
		coverUrl: coverMobyDick,
		description:
			'Obsessed captain Ahab hunts the white whale that took his leg, dragging his crew across the ocean toward a reckoning none of them can escape.',
		publisher: 'Richard Bentley',
		publishDate: '1851',
		copyright: 'Public domain',
		createdAt: daysAgo(25),
		readingTime: '8h 30m',
		versions: [{ level: 'C1', language: 'en', status: 'done', progress: 100 }],
	},
]

let gradedVersionIdCounter = 1000

const toGradedVersion = (
	bookId: number,
	seed: MockVersionSeed,
	createdAt: string,
): GradedVersion => ({
	id: gradedVersionIdCounter++,
	level: seed.level,
	language: seed.language,
	status: seed.status,
	progress: seed.progress,
	file: makeCover('#', `${bookId}-${seed.language}-${seed.level}.epub`),
	createdAt,
	updatedAt: createdAt,
})

export const MOCK_BOOKS: ApiBook[] = MOCK_BOOK_SEEDS.map((seed) => ({
	id: seed.id,
	title: seed.title,
	language: seed.language,
	authors: [author(seed.id, seed.author)],
	tags: seed.genres.map((genre, i) => tag(seed.id * 10 + i, genre)),
	cover: makeCover(seed.coverUrl, `${seed.title.toLowerCase().replace(/\s+/g, '-')}-cover.png`),
	gradedVersions: seed.versions.map((v) => ({ level: v.level, status: v.status })),
	createdAt: seed.createdAt,
}))

const MOCK_BOOK_DETAILS_BY_ID: Record<string, ApiBookDetail> = Object.fromEntries(
	MOCK_BOOK_SEEDS.map((seed) => {
		const detail: ApiBookDetail & { readingTime: string } = {
			id: seed.id,
			title: seed.title,
			language: seed.language,
			authors: [author(seed.id, seed.author)],
			tags: seed.genres.map((genre, i) => tag(seed.id * 10 + i, genre)),
			gradedVersions: seed.versions.map((v) => toGradedVersion(seed.id, v, seed.createdAt)),
			createdAt: seed.createdAt,
			description: seed.description,
			publisher: seed.publisher,
			publishDate: seed.publishDate,
			copyright: seed.copyright,
			seriesVolume: 0,
			series: null,
			identifiers: [
				{ type: 'ISBN-13', value: `978-0-${(1000000 + seed.id).toString().slice(-6)}-0` },
			],
			originalFile: makeCover('#', `${seed.title.toLowerCase().replace(/\s+/g, '-')}.epub`),
			cover: {
				original: makeCover(
					seed.coverUrl,
					`${seed.title.toLowerCase().replace(/\s+/g, '-')}-cover.png`,
				),
			},
			updatedAt: seed.createdAt,
			readingTime: seed.readingTime,
		}
		return [String(seed.id), detail]
	}),
)

export const getMockBookDetail = (bookId: string | number): ApiBookDetail | undefined =>
	MOCK_BOOK_DETAILS_BY_ID[String(bookId)]

export const getMockGradedVersions = (bookId: string | number): GradedVersion[] =>
	getMockBookDetail(bookId)?.gradedVersions ?? []

// ── Step-2 UI preview fixture ────────────────────────────────────────────
// A dedicated book/version whose status is permanently "processing", so a
// ProcessingBookForm pointed at it shows the in-progress UI without racing
// straight to "done" the way every other mock book (already finished) does.
export const PREVIEW_PROCESSING_BOOK_ID = -2
export const PREVIEW_PROCESSING_GRADED_VERSION_ID = -2

export const getPreviewProcessingBookDetail = (): ApiBookDetail => {
	const base = getMockBookDetail(1)!
	return {
		...base,
		id: PREVIEW_PROCESSING_BOOK_ID,
		gradedVersions: [
			{
				id: PREVIEW_PROCESSING_GRADED_VERSION_ID,
				level: 'A1',
				language: 'en',
				status: 'processing',
				progress: 55,
				file: makeCover('#', 'preview.epub'),
				createdAt: base.createdAt,
				updatedAt: base.createdAt,
			},
		],
	}
}

// ── "Upload a book" demo flow ────────────────────────────────────────────
// uploadBookApi creates an in-memory placeholder book; requestGradedVersionApi
// starts a fake conversion for it; getBookApi reports its progress against a
// wall-clock timer so ProcessingBookForm's polling loop plays out for real.

let uploadIdCounter = 9000
let uploadGradedVersionIdCounter = 90000

const uploadedBooks = new Map<number, ApiBookDetail>()
const activeConversions = new Map<
	number,
	{ gradedVersionId: number; level: LANGUAGE_LEVEL_KEY; language: string; startedAt: number }
>()

export const createMockUploadedBook = (file: File): ApiBookDetail => {
	const id = uploadIdCounter++
	const title = file.name.replace(/\.epub$/i, '') || 'Untitled Book'
	const now = new Date().toISOString()

	const detail: ApiBookDetail = {
		id,
		title,
		language: 'en',
		authors: [author(0, 'Unknown Author')],
		tags: [],
		gradedVersions: [],
		createdAt: now,
		description: 'Uploaded by you — this book is being prepared for conversion.',
		publisher: '—',
		publishDate: '—',
		copyright: '—',
		seriesVolume: 0,
		series: null,
		identifiers: [],
		originalFile: makeCover('#', file.name || 'book.epub'),
		cover: null,
		updatedAt: now,
	}

	uploadedBooks.set(id, detail)
	return detail
}

export const createMockGradedVersion = (
	bookId: number,
	level: LANGUAGE_LEVEL_KEY,
	language: string,
): GradedVersion => {
	const gradedVersionId = uploadGradedVersionIdCounter++
	activeConversions.set(bookId, { gradedVersionId, level, language, startedAt: Date.now() })

	return {
		id: gradedVersionId,
		level,
		language,
		status: 'pending',
		progress: 0,
		file: makeCover('#', `converted-${bookId}.epub`),
		createdAt: new Date().toISOString(),
		updatedAt: new Date().toISOString(),
	}
}

const CONVERSION_DURATION_MS = 5000

export const resolveMockUploadedBook = (bookId: number): ApiBookDetail | undefined => {
	const base = uploadedBooks.get(bookId)
	if (!base) return undefined

	const active = activeConversions.get(bookId)
	if (!active) return base

	const elapsed = Date.now() - active.startedAt
	const done = elapsed > CONVERSION_DURATION_MS
	const progress = done ? 100 : Math.min(95, Math.round((elapsed / CONVERSION_DURATION_MS) * 100))

	const version: GradedVersion = {
		id: active.gradedVersionId,
		level: active.level,
		language: active.language,
		status: done ? 'done' : 'processing',
		progress,
		file: makeCover('#', `converted-${bookId}.epub`),
		createdAt: base.createdAt,
		updatedAt: new Date().toISOString(),
	}

	return { ...base, gradedVersions: [version] }
}

export const isMockUploadedBook = (bookId: string | number) => uploadedBooks.has(Number(bookId))

// ── User / auth ───────────────────────────────────────────────────────────

export const MOCK_USER = {
	// Kept as a string so it matches the seeded useReaderStore userId exactly —
	// setUserId() wipes progressMap when the id changes, and "1" !== 1 in JS.
	id: '1',
	firstName: 'Alex',
	lastName: 'Morgan',
	email: 'alex.morgan@example.com',
	emailVerifiedAt: daysAgo(40),
	creditsLeft: 12,
	freeConversionsLeft: 1,
}

// ── Notifications ────────────────────────────────────────────────────────

export const MOCK_NOTIFICATIONS: Notification[] = [
	{
		id: 'n1',
		type: 'book_ready',
		title: 'Your book is ready!',
		message: '"A Study in Scarlet" is ready to read.',
		isRead: false,
		createdAt: daysAgo(0),
	},
	{
		id: 'n2',
		type: 'book_ready',
		title: '"The Great Gatsby" — Spanish B1 ready',
		message: 'Your requested translation has finished processing.',
		isRead: false,
		createdAt: daysAgo(1),
	},
	{
		id: 'n3',
		type: 'info',
		title: 'New feature: Vocabulary export',
		message: 'You can now download your saved vocabulary as a CSV file.',
		isRead: true,
		createdAt: daysAgo(5),
	},
	{
		id: 'n4',
		type: 'system',
		title: 'Welcome to Graded Readers',
		message: 'Your account has been created. Start by uploading a book or browsing the library.',
		isRead: true,
		createdAt: daysAgo(40),
	},
]

// ── Reading progress / vocabulary (seeds the zustand reader store) ────────
// Every saved word below is quoted directly from the real public-domain text
// in config/exampleEPUBText.ts, so the vocabulary list never shows a "quote"
// that isn't actually in the book. Books without wired-up reader text (e.g.
// "A Study in Scarlet") get a progress percentage but no saved words.

export const MOCK_PROGRESS_MAP: Record<string, BookData> = {
	'1': {
		// Alice's Adventures in Wonderland
		progress: 0.55,
		currentPage: 1,
		newWords: [
			{
				word: 'Remarkable',
				sentence: 'There was nothing so very remarkable in that.',
			},
			{
				word: 'Curiosity',
				sentence:
					'Burning with curiosity, she ran across the field after it, and was just in time to see it pop down a large rabbit-hole under the hedge.',
			},
			{
				word: 'Flashed',
				sentence:
					'It flashed across her mind that she had never before seen a rabbit with either a waistcoat-pocket, or a watch to take out of it.',
			},
			{
				word: 'Suddenly',
				sentence:
					'The rabbit-hole went straight on like a tunnel for some way, and then dipped suddenly down, so suddenly that Alice had not a moment to think about stopping herself.',
			},
		],
	},
	'2': {
		// A Study in Scarlet — progress only, no reader text wired up yet
		progress: 0.15,
		currentPage: 0,
		newWords: [],
	},
	'4': {
		// Pride and Prejudice — finished (only 1 demo page is wired up)
		progress: 1,
		currentPage: 0,
		newWords: [
			{
				word: 'Acknowledged',
				sentence:
					'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.',
			},
			{
				word: 'Neighbourhood',
				sentence:
					'However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families.',
			},
			{
				word: 'Impatiently',
				sentence: '"Do not you want to know who has taken it?" cried his wife impatiently.',
			},
		],
	},
}

export const MOCK_USER_ID = String(MOCK_USER.id)
