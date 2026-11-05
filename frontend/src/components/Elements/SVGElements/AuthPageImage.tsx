import authPageImageDarkAnimatedPart1 from '../../../assets/auth-page-image-dark-animated-part-1.svg'
import authPageImageLight from '../../../assets/auth-page-image-light.svg'

const AuthPageImage = () => {

	return (
		<div className="relative w-[580px] h-[480px]">
			<>
					<img
						src={authPageImageLight}
						alt="auth-page-image"
						className="top-1/2 left-1/2 absolute -translate-x-1/2 -translate-y-1/2"
					/>
					<img
						src={authPageImageDarkAnimatedPart1}
						alt="auth-page-image"
						className="top-[20.5%] left-[73.5%] absolute -translate-x-1/2 -translate-y-1/2"
					/>
				</>
		</div>
	)
}

export default AuthPageImage
