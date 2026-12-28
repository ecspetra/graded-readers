import { TooltipProvider } from '@radix-ui/react-tooltip'
import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { useAuth } from '../../hooks/useAuth'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import Library from '../../pages/Library'
import NotFound from '../../pages/NotFound'
import { useReaderStore } from '../../store/useReaderStore'
import Container from '../Container/Container'
import ModalRoot from '../Elements/Modal/ModalRoot'
import PageBackground from '../Elements/PageBackground/PageBackground'
import PageLoader from '../Elements/SVGElements/PageLoader'
import ToastProvider from '../Elements/Toast/ToastProvider'
import Footer from '../Footer/Footer'
import Header from '../Header/Header'
import ProtectedReaderRoute from '../ProtectedRoutes/ProtectedReaderRoute'
import ProtectedVerifiedRoute from '../ProtectedRoutes/ProtectedVerifiedRoute'
import ScrollToTop from '../ScrollToTop/ScrollToTop'
import SidebarMenu from '../SidebarMenu/SidebarMenu'
import { useSyncLegacyVocabulary } from '../Vocabulary/hooks/useSyncLegacyVocabulary'
import LayoutProvider from './LayoutProvider'

const About = lazy(() => import('../../pages/About'))
const AddBook = lazy(() => import('../../pages/AddBook'))
const Auth = lazy(() => import('../../pages/Auth'))
const BookPage = lazy(() => import('../../pages/BookPage'))
const Conversions = lazy(() => import('../../pages/Conversions'))
const Home = lazy(() => import('../../pages/Home'))
const LevelBooks = lazy(() => import('../../pages/LevelBooks'))
const Profile = lazy(() => import('../../pages/Profile'))
const ReaderPage = lazy(() => import('../../pages/ReaderPage'))
const ResetPassword = lazy(() => import('../../pages/ResetPassword'))
const VerifyEmail = lazy(() => import('../../pages/VerifyEmail'))
const VerifyEmailCallback = lazy(() => import('../../pages/VerifyEmailCallback'))
const Vocabulary = lazy(() => import('../../pages/Vocabulary'))

const AppRoutes = () => (
	<Routes>
		<Route path={ROUTES.HOME} element={<Home />} />
		<Route path={ROUTES.ABOUT} element={<About />} />
		<Route path={ROUTES.LIBRARY} element={<Library />} />
		<Route path={ROUTES.AUTH} element={<Auth />} />
		<Route path={ROUTES.SIGNUP} element={<Auth />} />
		<Route path={ROUTES.FORGOT_PASSWORD} element={<Auth />} />
		<Route path={ROUTES.RESET_PASSWORD} element={<ResetPassword />} />
		<Route path={ROUTES.VERIFY_EMAIL} element={<VerifyEmail />} />
		<Route path={ROUTES.VERIFY_EMAIL_CALLBACK} element={<VerifyEmailCallback />} />
		<Route path={ROUTES.ADD_BOOK} element={<AddBook />} />
		<Route path={ROUTES.BOOK_PAGE} element={<BookPage />} />
		<Route path={ROUTES.LEVEL_BOOKS} element={<LevelBooks />} />
		<Route element={<ProtectedVerifiedRoute />}>
			<Route path={ROUTES.VOCABULARY} element={<Vocabulary />} />
			<Route path={ROUTES.PROFILE} element={<Profile />} />
			<Route path={ROUTES.CONVERSIONS} element={<Conversions />} />
		</Route>
		<Route element={<ProtectedReaderRoute />}>
			<Route path={ROUTES.READER_PAGE} element={<ReaderPage />} />
		</Route>
		<Route path={ROUTES.NOT_FOUND} element={<NotFound />} />
	</Routes>
)

const useSyncReaderUser = () => {
	const { user } = useAuth()
	const setUserId = useReaderStore((state) => state.setUserId)
	const storeUserId = useReaderStore((state) => state.userId)
	const userId = user ? String(user.id) : null

	useEffect(() => {
		if (userId) setUserId(userId)
	}, [userId, setUserId])

	useSyncLegacyVocabulary(Boolean(userId) && storeUserId === userId)
}

const AppContent = () => {
	useSyncReaderUser()
	useDocumentTitle()

	return (
		<LayoutProvider>
			<TooltipProvider delayDuration={200}>
				<ToastProvider>
					<ScrollToTop />
					<PageBackground />
					<div className="flex justify-between items-start lg:gap-4 w-full min-h-dvh">
						<SidebarMenu />
						<div className="flex flex-col items-start w-full min-w-0">
							<Header />
							<Container>
								<Suspense fallback={<PageLoader isCentered />}>
									<AppRoutes />
								</Suspense>
							</Container>
							<Footer />
						</div>
					</div>
					<ModalRoot />
				</ToastProvider>
			</TooltipProvider>
		</LayoutProvider>
	)
}

export default AppContent
