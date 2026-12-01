import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { LayoutProvider } from '../../context/LayoutContext'
import { useAuth } from '../../hooks/useAuth'
import { ToastProvider } from '../../hooks/useToast'
import Library from '../../pages/Library'
import { useReaderStore } from '../../store/useReaderStore'
import Container from '../Container/Container'
import Loader from '../Elements/SVGElements/Loader'
import ModalRoot from '../Elements/Modal/ModalRoot'
import PageBackground from '../Elements/PageBackground/PageBackground'
import Footer from '../Footer/Footer'
import Header from '../Header/Header'
import { useSyncLegacyVocabulary } from '../Vocabulary/hooks/useSyncLegacyVocabulary'
import ProtectedReaderRoute from '../ProtectedRoutes/ProtectedReaderRoute'
import ProtectedVerifiedRoute from '../ProtectedRoutes/ProtectedVerifiedRoute'
import ScrollToTop from '../ScrollToTop/ScrollToTop'
import SidebarMenu from '../SidebarMenu/SidebarMenu'

const AddBook = lazy(() => import('../../pages/AddBook'))
const Auth = lazy(() => import('../../pages/Auth'))
const BookPage = lazy(() => import('../../pages/BookPage'))
const Conversions = lazy(() => import('../../pages/Conversions'))
const NotFound = lazy(() => import('../../pages/NotFound'))
const Profile = lazy(() => import('../../pages/Profile'))
const ReaderPage = lazy(() => import('../../pages/ReaderPage'))
const ResetPassword = lazy(() => import('../../pages/ResetPassword'))
const VerifyEmail = lazy(() => import('../../pages/VerifyEmail'))
const VerifyEmailCallback = lazy(() => import('../../pages/VerifyEmailCallback'))
const Vocabulary = lazy(() => import('../../pages/Vocabulary'))

const AppRoutes = () => (
	<>
		<ScrollToTop />
		<PageBackground />
		<div className="flex justify-between items-start lg:gap-4 w-full h-full">
			<SidebarMenu />
			<div className="flex flex-col items-start w-full min-w-0">
				<Header />
				<Container>
					<Suspense fallback={<Loader classNames="m-auto" />}>
						<Routes>
							<Route path={ROUTES.HOME} element={<Navigate to={ROUTES.LIBRARY} replace />} />
							<Route path={ROUTES.LIBRARY} element={<Library />} />
							<Route
								path={ROUTES.VOCABULARY}
								element={
									<ProtectedVerifiedRoute>
										<Vocabulary />
									</ProtectedVerifiedRoute>
								}
							/>
							<Route path={ROUTES.AUTH} element={<Auth />} />
							<Route path={ROUTES.SIGNUP} element={<Auth />} />
							<Route path={ROUTES.FORGOT_PASSWORD} element={<Auth />} />
							<Route path={ROUTES.ADD_BOOK} element={<AddBook />} />
							<Route
								path={ROUTES.PROFILE}
								element={
									<ProtectedVerifiedRoute>
										<Profile />
									</ProtectedVerifiedRoute>
								}
							/>
							<Route path={ROUTES.RESET_PASSWORD} element={<ResetPassword />} />
							<Route path={ROUTES.BOOK_PAGE} element={<BookPage />} />
							<Route
								path={ROUTES.READER_PAGE}
								element={
									<ProtectedReaderRoute>
										<ReaderPage />
									</ProtectedReaderRoute>
								}
							/>
							<Route path={ROUTES.VERIFY_EMAIL} element={<VerifyEmail />} />
							<Route path={ROUTES.VERIFY_EMAIL_CALLBACK} element={<VerifyEmailCallback />} />
							<Route
								path={ROUTES.CONVERSIONS}
								element={
									<ProtectedVerifiedRoute>
										<Conversions />
									</ProtectedVerifiedRoute>
								}
							/>
							<Route path={ROUTES.NOT_FOUND} element={<NotFound />} />
						</Routes>
					</Suspense>
				</Container>
				<Footer />
			</div>
		</div>
	</>
)

const useSyncReaderUser = () => {
	const { user } = useAuth()
	const setUserId = useReaderStore((s) => s.setUserId)
	const userId = user ? String(user.id) : null
	const storeUserId = useReaderStore((s) => s.userId)

	useEffect(() => {
		if (userId) setUserId(userId)
	}, [userId, setUserId])

	useSyncLegacyVocabulary(Boolean(userId) && storeUserId === userId)
}

const AppContent = () => {
	useSyncReaderUser()

	return (
		<LayoutProvider>
			<ToastProvider>
				<AppRoutes />
				<ModalRoot />
			</ToastProvider>
		</LayoutProvider>
	)
}

export default AppContent
