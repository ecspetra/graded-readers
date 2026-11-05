import bgShapeLight from '../../../assets/bg-shape-1-light.svg'

const BackgroundShape1 = () => {

	return (
		<img
			src={bgShapeLight}
			alt="background-shape"
			className={`absolute h-[880px] top-1/2 right-0 -translate-y-1/2 z-10 opacity-100`}
		/>
	)
}

export default BackgroundShape1
