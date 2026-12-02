import { useNavigate } from 'react-router-dom'
import Button from '../components/Elements/Button/Button'
import CustomProgress from '../components/Elements/CustomProgress/CustomProgress'
import Overline from '../components/Elements/Overline/Overline'
import StatValue from '../components/Elements/StatValue/StatValue'
import MagicIcon from '../components/Elements/SVGElements/MagicIcon'
import MyBooksIcon from '../components/Elements/SVGElements/MyBooksIcon'
import UpgradeToProImage from '../components/Elements/SVGElements/UpgradeToProImage'
import Title from '../components/Title/Title'
import { ROUTE_PATHS, ROUTES } from '../constants/routes'
import { useAuth } from '../hooks/useAuth'
import { BOOKS_LISTS } from '../types/book'

const Conversions = () => {
	const navigate = useNavigate()
	const { conversionsLeft, conversionsLimit, account } = useAuth()
	const used = account?.conversionsUsed ?? 0
	const usedPercent = conversionsLimit ? (used / conversionsLimit) * 100 : 0

	return (
		<div className="z-10 flex flex-col flex-1 justify-center items-center self-center w-full max-w-xl">
			<div className="p-5 sm:p-10 w-full text-center card">
				<UpgradeToProImage className="mx-auto mb-6" />
				<Title titleType="h3" as="h1" className="mb-2">
					Free conversions
				</Title>
				<p className="mb-8 font-medium text-ink-muted">
					While Graded Readers is in early access, every account can convert {conversionsLimit}{' '}
					books for free.
				</p>
				<div className="mb-8 text-left">
					<div className="flex justify-between items-end mb-2">
						<Overline>Used</Overline>
						<StatValue value={used} total={conversionsLimit} />
					</div>
					<CustomProgress percent={usedPercent} variant="bar" />
				</div>
				{conversionsLeft > 0 ? (
					<Button
						variant="primary"
						icon={<MagicIcon />}
						onClick={() => void navigate(ROUTES.ADD_BOOK)}
						className="w-full"
					>
						Convert a book
					</Button>
				) : (
					<Button
						variant="primary"
						icon={<MyBooksIcon />}
						onClick={() => void navigate(ROUTE_PATHS.library(BOOKS_LISTS.my_books.value))}
						className="w-full"
					>
						Go to My Books
					</Button>
				)}
			</div>
		</div>
	)
}

export default Conversions
