import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { LayoutProvider } from '../../context/LayoutContext'
import { useAuth } from '../../hooks/useAuth'
import { ToastProvider } from '../../hooks/useToast'
import AddBook from '../../pages/AddBook'
import Auth from '../../pages/Auth'
import BookPage from '../../pages/BookPage'
import Conversions from '../../pages/Conversions'
import Library from '../../pages/Library'
import NotFound from '../../pages/NotFound'
import Profile from '../../pages/Profile'
import ReaderPage from '../../pages/ReaderPage'
import ResetPassword from '../../pages/ResetPassword'
import VerifyEmail from '../../pages/VerifyEmail'
import VerifyEmailCallback from '../../pages/VerifyEmailCallback'
import Vocabulary from '../../pages/Vocabulary'
import { useReaderStore } from '../../store/useReaderStore'
import Container from '../Container/Container'
import ModalRoot from '../Elements/Modal/ModalRoot'
import PageBackground from '../Elements/PageBackground/PageBackground'
import Footer from '../Footer/Footer'
import Header from '../Header/Header'
import { useSyncLegacyVocabulary } from '../Vocabulary/hooks/useSyncLegacyVocabulary'
import ProtectedReaderRoute from '../ProtectedRoutes/ProtectedReaderRoute'
import ProtectedVerifiedRoute from '../ProtectedRoutes/ProtectedVerifiedRoute'
import SidebarMenu from '../SidebarMenu/SidebarMenu'

const AppRoutes: React.FC = () => (
	<>
		<PageBackground />
		<div className="flex justify-between items-start lg:gap-4 w-full h-full">
			<SidebarMenu />
			<div className="flex flex-col justify-start items-start w-full min-w-0">
				<Header />
				<Container>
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
				</Container>
				<Footer />
			</div>
		</div>
	</>
)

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
