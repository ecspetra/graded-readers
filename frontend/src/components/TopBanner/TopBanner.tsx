import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import BackgroundShape1 from '../Elements/BackgroundShapes/BackgroundShape1'
import Button from '../Elements/Button/Button'
import ArrowIcon from '../Elements/SVGElements/ArrowIcon'
import MainPageImage1 from '../Elements/SVGElements/MainPageImage1'
import Title from '../Title/Title'

const TopBanner = () => {
	const navigate = useNavigate()

	return (
		<div className="relative flex flex-col items-center w-full h-full min-h-[calc(100vh-48px)]">
			<BackgroundShape1 />
			<div className="z-10 flex flex-1 justify-between items-center mt-36">
				<div className="flex-1">
					<div className="mb-12">
						<Title titleType="h1">
							<span>Read what you love, </span>
							<span className="text-6xl">comfortably</span>
						</Title>
						<div className="max-w-lg">
							<p>
								<span className="font-semibold accent">
									Our AI adjusts any book to match your ideal reading level
								</span>{' '}
								— so you can always enjoy the stories you love.{' '}
								<span className="bold">
									Upload any book, set your level, and keep reading without limits!
								</span>
							</p>
						</div>
					</div>
					<Button buttonType="primary" onClick={() => navigate(ROUTES.ADD_BOOK)}>
						Get Your Graded Reader
					</Button>
				</div>
				<MainPageImage1 />
			</div>
			<div className="z-10 flex justify-center items-center min-h-36">
				<p className="text-sm">
					Check what reading level&nbsp;<span className="accent">matches you best</span>
					<ArrowIcon color="rgb(var(--color-royal-lilac))" classNames="w-6 h-6 inline" />
				</p>
			</div>
		</div>
	)
}

export default TopBanner
