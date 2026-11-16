import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { LayoutProvider } from '../../context/LayoutContext'
import { useAuth } from '../../hooks/useAuth'
import { ToastProvider } from '../../hooks/useToast'
import AddBook from '../../pages/AddBook'
import Auth from '../../pages/Auth'
import BookPage from '../../pages/BookPage'
import BuyCredits from '../../pages/BuyCredits'
import Home from '../../pages/Home'
import Library from '../../pages/Library'
import NotFound from '../../pages/NotFound'
import Profile from '../../pages/Profile'
import ReaderPage from '../../pages/ReaderPage'
import ResetPassword from '../../pages/ResetPassword'
import UpgradeToPro from '../../pages/UpgradeToPro'
import VerifyEmail from '../../pages/VerifyEmail'
import VerifyEmailCallback from '../../pages/VerifyEmailCallback'
import Vocabulary from '../../pages/Vocabulary'
import { useReaderStore } from '../../store/useReaderStore'
import Container from '../Container/Container'
import ModalRoot from '../Elements/Modal/ModalRoot'
import PageBackground from '../Elements/PageBackground/PageBackground'
import Footer from '../Footer/Footer'
import LandingFooter from '../Footer/LandingFooter'
import Header from '../Header/Header'
import { useSyncLegacyVocabulary } from '../Vocabulary/hooks/useSyncLegacyVocabulary'
import HeaderLandingPage from '../HeaderLandingPage/HeaderLandingPage'
import ProtectedReaderRoute from '../ProtectedRoutes/ProtectedReaderRoute'
import ProtectedVerifiedRoute from '../ProtectedRoutes/ProtectedVerifiedRoute'
import SidebarMenu from '../SidebarMenu/SidebarMenu'

const AppRoutes: React.FC = () => {
	const location = useLocation()
	const isLandingPage = location.pathname === ROUTES.HOME

	if (isLandingPage) {
		return (
			<div className="flex flex-col w-full min-h-screen">
				<HeaderLandingPage />
				<main className="flex-1 mt-14">
					<Routes>
						<Route path={ROUTES.HOME} element={<Home />} />
					</Routes>
				</main>
				<LandingFooter />
			</div>
		)
	}

	return (
		<>
			<PageBackground />
			<div className="flex justify-between items-start gap-4 w-full">
				<SidebarMenu />
				<div className="flex flex-col justify-start items-start w-full">
					<Header />
					<Container>
						<Routes>
							<Route path={ROUTES.HOME} element={<Home />} />
							<Route path={ROUTES.LIBRARY} element={<Library />} />
							<Route path={ROUTES.VOCABULARY} element={<Vocabulary />} />
							<Route path={ROUTES.AUTH} element={<Auth />} />
							<Route path={ROUTES.SIGNUP} element={<Auth />} />
							<Route path={ROUTES.FORGOT_PASSWORD} element={<Auth />} />
							<Route path={ROUTES.ADD_BOOK} element={<AddBook />} />
							<Route path={ROUTES.PROFILE} element={<Profile />} />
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
								path={ROUTES.UPGRADE_TO_PRO}
								element={
									<ProtectedVerifiedRoute>
										<UpgradeToPro />
									</ProtectedVerifiedRoute>
								}
							/>
							<Route
								path={ROUTES.BUY_CREDITS}
								element={
									<ProtectedVerifiedRoute>
										<BuyCredits />
									</ProtectedVerifiedRoute>
								}
							/>
							<Route path={ROUTES.NOT_FOUND} element={<NotFound />} />
						</Routes>
					</Container>
					<Footer />
				</div>
			</div>
		</>
	)
}

// Прогресс чтения хранится в браузере по пользователю: при входе другого
// пользователя стор очищает чужие данные (см. setUserId). Словарь хранится на
// сервере; слова из старых версий приложения переносятся туда один раз
const useSyncReaderUser = () => {
	const { user } = useAuth()
	const setUserId = useReaderStore((s) => s.setUserId)
	const userId = user ? String(user.id) : null
	const storeUserId = useReaderStore((s) => s.userId)

	useEffect(() => {
		if (userId) setUserId(userId)
	}, [userId, setUserId])

	// Только после setUserId: иначе чужие слова уйдут в словарь вошедшего пользователя
	useSyncLegacyVocabulary(Boolean(userId) && storeUserId === userId)
}

const AppContent: React.FC = () => {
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
