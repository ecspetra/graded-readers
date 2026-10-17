import { useLocation, useNavigate } from 'react-router-dom'
import Button from '../components/Elements/Button/Button'
import VerifyEmailImage from '../components/Elements/SVGElements/VerifyEmailImage'
import Title from '../components/Title/Title'
import { ROUTES } from '../constants/routes'

const VerifyEmail: React.FC = () => {
	const location = useLocation()
	const navigate = useNavigate()
	const email = (location.state as { email?: string } | null)?.email || ''

	return (
		<div className="relative flex flex-col flex-1 justify-center items-center self-center p-6 w-full h-full min-h-full text-center">
			<VerifyEmailImage />
			<Title titleType="h2" classNames="mt-8 !mb-2">
				Check your email
			</Title>
			<p className="mb-6 text-text_secondary_color">
				We’ve sent a confirmation link to <b>{email || 'your email'}</b>.<br />
				Please follow the link in your email to activate your account.
			</p>
			{/* allauth сам отправляет письмо повторно, когда неподтверждённый пользователь логинится */}
			<p className="mb-6 text-text_secondary_color text-sm">
				Didn’t get the email? Log in again and we’ll send a new link.
			</p>
			<Button buttonType="primary" onClick={() => navigate(ROUTES.AUTH)}>
				Back to Log in
			</Button>
		</div>
	)
}

export default VerifyEmail
