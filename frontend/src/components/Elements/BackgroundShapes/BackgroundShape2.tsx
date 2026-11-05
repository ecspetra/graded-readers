import bgShapeLight from '../../../assets/bg-shape-test.svg'

const BackgroundShape2 = () => {

	return (
		<img
			src={bgShapeLight}
			alt="background-shape"
			className={`absolute h-[880px] top-1/2 right-1/2 -translate-x-1/2 -translate-y-1/2 z-10 `}
		/>
	)
}

export default BackgroundShape2
