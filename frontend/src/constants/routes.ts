// Пути auth-страниц совпадают с HEADLESS_FRONTEND_URLS в config/settings/base.py:
// по ним allauth строит ссылки в письмах (подтверждение email, сброс пароля).
export const ROUTES = {
	HOME: '/',
	LIBRARY: '/books',
	VOCABULARY: '/vocabulary',
	AUTH: '/auth',
	SIGNUP: '/signup',
	FORGOT_PASSWORD: '/account/password/reset',
	RESET_PASSWORD: '/account/password/reset/key/:key',
	ADD_BOOK: '/add-book',
	PROFILE: '/profile',
	BOOK_PAGE: '/books/:bookId',
	READER_PAGE: '/reader/:bookId',
	VERIFY_EMAIL: '/verify-email',
	VERIFY_EMAIL_CALLBACK: '/account/verify-email/:key',
	UPGRADE_TO_PRO: '/upgrade-to-pro',
	BUY_CREDITS: '/buy-credits',
	NOT_FOUND: '*',
} as const

export type Route = (typeof ROUTES)[keyof typeof ROUTES]

export const ROUTE_PATHS = {
	bookPage: (bookId: string | number) => `/books/${bookId}`,
	// Без versionId читалка откроет текст, на котором пользователь остановился
	readerPage: (bookId: string | number, versionId?: string | null) =>
		versionId ? `/reader/${bookId}?version=${versionId}` : `/reader/${bookId}`,
}
