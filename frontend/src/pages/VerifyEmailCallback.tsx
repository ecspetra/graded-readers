import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import ButtonLink from '../components/Elements/Button/ButtonLink'
import Loader from '../components/Elements/SVGElements/Loader'
import VerifyEmailCallbackImage from '../components/Elements/SVGElements/VerifyEmailCallbackImage'
import CenteredPage from '../components/PageLayout/CenteredPage'
import Title from '../components/Title/Title'
import { ROUTES } from '../constants/routes'
import { useAuth } from '../hooks/useAuth'

type VerificationStatus = 'loading' | 'success' | 'error'

const VerifyEmailCallback = () => {
	const { verifyEmail } = useAuth()
	const { key } = useParams()
	const [status, setStatus] = useState<VerificationStatus>(key ? 'loading' : 'error')
	const [isAuthenticated, setIsAuthenticated] = useState(false)
	const isRequestSentRef = useRef(false)

	useEffect(() => {
		if (!key || isRequestSentRef.current) return
		isRequestSentRef.current = true

		verifyEmail(key)
			.then((response) => {
				setIsAuthenticated(Boolean(response.meta?.isAuthenticated))
				setStatus('success')
			})
			.catch(() => setStatus('error'))
	}, [key, verifyEmail])

	if (status === 'loading') {
		return (
			<CenteredPage>
				<Loader />
				<Title titleType="h2" as="h1" className="mt-4 mb-2">
					Verifying your email...
				</Title>
			</CenteredPage>
		)
	}

	if (status === 'error') {
		return (
			<CenteredPage className="px-2">
				<Title titleType="h2" as="h1" className="mb-2">
					Verification failed
				</Title>
				<p className="mb-6">
					This link is invalid or expired. Log in to receive a new confirmation email.
				</p>
				<ButtonLink to={ROUTES.AUTH} variant="primary">
					Back to Log in
				</ButtonLink>
			</CenteredPage>
		)
	}

	return (
		<CenteredPage className="px-2">
			<VerifyEmailCallbackImage />
			<Title titleType="h2" as="h1" className="mt-8 mb-2">
				Email verified
			</Title>
			<p className="mb-6">
				Your email has been successfully confirmed.{!isAuthenticated && ' You can now log in.'}
			</p>
			<ButtonLink to={isAuthenticated ? ROUTES.LIBRARY : ROUTES.AUTH} variant="primary">
				{isAuthenticated ? 'Go to Library' : 'Back to Log in'}
			</ButtonLink>
		</CenteredPage>
	)
}

export default VerifyEmailCallback
