import { useGoogleLogin } from '@react-oauth/google'
import Button from '../Button/Button'

interface GoogleButtonProps {
	classNames?: string
}

const GoogleButton: React.FC<GoogleButtonProps> = ({ classNames = '' }) => {
	const login = useGoogleLogin({
		onSuccess: (tokenResponse) => console.log(tokenResponse),
		onError: () => console.log('Login Failed'),
	})

	return (
		<Button buttonType="googleAuth" onClick={() => login()} classNames={classNames}>
			Continue with Google
		</Button>
	)
}

export default GoogleButton
