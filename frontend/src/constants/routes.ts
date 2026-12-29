export const ROUTES = {
	HOME: '/',
	ABOUT: '/about',
	LIBRARY: '/books',
	VOCABULARY: '/vocabulary',
	AUTH: '/auth',
	SIGNUP: '/signup',
	FORGOT_PASSWORD: '/account/password/reset',
	RESET_PASSWORD: '/account/password/reset/key/:key',
	ADD_BOOK: '/add-book',
	PROFILE: '/profile',
	BOOK_PAGE: '/books/:bookId',
	LEVEL_BOOKS: '/books/:language/:level',
	READER_PAGE: '/reader/:bookId',
	VERIFY_EMAIL: '/verify-email',
	VERIFY_EMAIL_CALLBACK: '/account/verify-email/:key',
	CONVERSIONS: '/conversions',
	NOT_FOUND: '*',
} as const

export type Route = (typeof ROUTES)[keyof typeof ROUTES]

const withQuery = (path: string, params: Record<string, string | null | undefined>) => {
	const query = new URLSearchParams(
		Object.entries(params).filter((entry): entry is [string, string] => Boolean(entry[1])),
	).toString()
	return query ? `${path}?${query}` : path
}

export const ROUTE_PATHS = {
	library: (list?: string | null) => withQuery(ROUTES.LIBRARY, { list }),
	publicLibraryPage: (page: number) =>
		withQuery(ROUTES.LIBRARY, { page: page > 1 ? String(page) : null }),
	levelBooks: (languageName: string, level: string) =>
		`/books/${languageName}/${level}`.toLowerCase(),
	bookPage: (bookId: string | number, fromList?: string | null) =>
		withQuery(`/books/${bookId}`, { list: fromList }),
	readerPage: (bookId: string | number, versionId?: string | null) =>
		withQuery(`/reader/${bookId}`, { version: versionId }),
}
