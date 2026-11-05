import logoImageLight from '../../../assets/logo-light.svg'

const LogoImage = () => {

	return (
		<span className="relative">
			<span className="top-1/2 left-[15px] z-0 absolute bg-accent/30 blur-md size-8 -translate-x-1/2 -translate-y-1/2" />
			<img
				src={logoImageLight}
				alt="GradedReaders"
				width={177}
				className="z-10 relative"
			/>
		</span>
	)
}

export default LogoImage
