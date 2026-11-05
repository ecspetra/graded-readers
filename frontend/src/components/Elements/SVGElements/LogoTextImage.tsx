import logoTextImageLight from '../../../assets/logo-text-light.svg'

interface LogoTextImageProps {
	classNames?: string
}

const LogoTextImage: React.FC<LogoTextImageProps> = ({ classNames = '' }) => {

	return (
		<img
			src={logoTextImageLight}
			alt="GradedReaders"
			className={classNames}
		/>
	)
}

export default LogoTextImage
