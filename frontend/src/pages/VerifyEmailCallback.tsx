import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Button from '../components/Elements/Button/Button'
import Loader from '../components/Elements/SVGElements/Loader'
import VerifyEmailCallbackImage from '../components/Elements/SVGElements/VerifyEmailCallbackImage'
import Title from '../components/Title/Title'
import { ROUTES } from '../constants/routes'
import { useAuth } from '../hooks/useAuth'

const VerifyEmailCallback: React.FC = () => {
	const { verifyEmail } = useAuth()
	const { key } = useParams()
	const navigate = useNavigate()
	const [status, setStatus] = useState<'loading' | 'success' | 'error'>(key ? 'loading' : 'error')
	const [isAuthenticated, setIsAuthenticated] = useState(false)
	// StrictMode запускает эффект дважды, а ключ подтверждения одноразовый
	const isRequestSent = useRef(false)

	useEffect(() => {
		if (!key || isRequestSent.current) return
		isRequestSent.current = true

		verifyEmail(key)
			.then((response) => {
				setIsAuthenticated(Boolean(response.meta?.isAuthenticated))
				setStatus('success')
			})
			.catch(() => setStatus('error'))
	}, [key, verifyEmail])

	const successBlock = (
		<>
			<VerifyEmailCallbackImage />
			<Title titleType="h2" classNames="mt-8 !mb-2">
				Email verified
			</Title>
			{isAuthenticated ? (
				<>
					<p className="mb-6">Your email has been successfully confirmed.</p>
					<Button buttonType="primary" onClick={() => navigate(ROUTES.LIBRARY)}>
						Go to Library
					</Button>
				</>
			) : (
				<>
					<p className="mb-6">Your email has been successfully confirmed. You can now log in.</p>
					<Button buttonType="primary" onClick={() => navigate(ROUTES.AUTH)}>
						Back to Log in
					</Button>
				</>
			)}
		</>
	)

	const errorBlock = (
		<>
			<Title titleType="h2" classNames="!mb-2">
				Verification failed
			</Title>
			<p className="mb-6">
				This link is invalid or expired. Log in to receive a new confirmation email.
			</p>
			<Button buttonType="primary" onClick={() => navigate(ROUTES.AUTH)}>
				Back to Log in
			</Button>
		</>
	)

	const loadingBlock = (
		<>
			<Loader />
			<Title titleType="h2" classNames="mt-4 !mb-2">
				Verifying your email...
			</Title>
		</>
	)

	return (
		<div className="relative flex flex-col flex-1 justify-center items-center self-center w-full h-full min-h-full">
			{status === 'loading' ? loadingBlock : status === 'success' ? successBlock : errorBlock}
		</div>
	)
}

export default VerifyEmailCallback
