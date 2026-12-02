import { useLocation } from 'react-router-dom'
import ButtonLink from '../components/Elements/Button/ButtonLink'
import VerifyEmailImage from '../components/Elements/SVGElements/VerifyEmailImage'
import CenteredPage from '../components/PageLayout/CenteredPage'
import Title from '../components/Title/Title'
import { ROUTES } from '../constants/routes'

const getStateEmail = (state: unknown) =>
	typeof state === 'object' && state !== null && 'email' in state && typeof state.email === 'string'
		? state.email
		: ''

const VerifyEmail = () => {
	const email = getStateEmail(useLocation().state)

	return (
		<CenteredPage className="px-2">
			<VerifyEmailImage />
			<Title titleType="h2" as="h1" className="mt-8 mb-2">
				Check your email
			</Title>
			<p className="mb-6 max-w-md text-ink-muted">
				We’ve sent a confirmation link to <b className="break-all">{email || 'your email'}</b>.
				Please follow the link in your email to activate your account.
			</p>
			<p className="mb-6 text-ink-muted text-sm">
				Didn’t get the email? Log in again and we’ll send a new link.
			</p>
			<ButtonLink to={ROUTES.AUTH} variant="primary">
				Back to Log in
			</ButtonLink>
		</CenteredPage>
	)
}

export default VerifyEmail
