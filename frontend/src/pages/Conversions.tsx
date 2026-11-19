import { useNavigate } from 'react-router-dom'
import Button from '../components/Elements/Button/Button'
import CustomProgress from '../components/Elements/CustomProgress/CustomProgress'
import MagicIcon from '../components/Elements/SVGElements/MagicIcon'
import MyBooksIcon from '../components/Elements/SVGElements/MyBooksIcon'
import UpgradeToProImage from '../components/Elements/SVGElements/UpgradeToProImage'
import Title from '../components/Title/Title'
import { ROUTES } from '../constants/routes'
import { useAuth } from '../hooks/useAuth'
import { BOOKS_LISTS } from '../types/book'

const FACTS = [
	'One conversion is one new version of a book: a target language and a CEFR level.',
	'Requesting the same version again is free, and a failed conversion is retried for free.',
	'Deleting a book or a version does not give the conversion back.',
]

// Бесплатный лимит конвертаций (оплаты пока нет)
const Conversions: React.FC = () => {
	const navigate = useNavigate()
	const { conversionsLeft, conversionsLimit, account } = useAuth()
	const used = account?.conversionsUsed ?? 0

	return (
		<div className="z-10 flex flex-col flex-1 justify-center items-center self-center w-full max-w-xl">
			<div className="p-6 sm:p-10 w-full text-center card">
				<UpgradeToProImage classNames="mx-auto mb-6" />
				<Title titleType="h3" classNames="mb-2">
					Free conversions
				</Title>
				<p className="mb-8 font-medium text-ink-muted">
					While Graded Readers is in early access, every account can convert {conversionsLimit}{' '}
					books for free.
				</p>
				<div className="mb-8 text-left">
					<div className="flex justify-between items-end mb-2">
						<span className="font-extrabold text-ink-muted text-xs uppercase tracking-wider">
							Used
						</span>
						<span className="font-bold text-2xl tabular-nums">
							{used}
							<span className="font-semibold text-ink-muted text-base"> / {conversionsLimit}</span>
						</span>
					</div>
					<CustomProgress
						progress={conversionsLimit ? used / conversionsLimit : 0}
						variant="readingProgressInHeader"
						isStaticStyle
					/>
				</div>
				<ul className="flex flex-col gap-3 mb-8 font-medium text-ink-soft text-sm text-left list-disc list-inside">
					{FACTS.map((fact) => (
						<li key={fact}>{fact}</li>
					))}
				</ul>
				{conversionsLeft > 0 ? (
					<Button
						buttonType="primary"
						buttonIcon={<MagicIcon classNames="size-5" />}
						onClick={() => navigate(ROUTES.ADD_BOOK)}
						classNames="w-full"
					>
						Convert a book
					</Button>
				) : (
					<Button
						buttonType="primary"
						buttonIcon={<MyBooksIcon classNames="size-5" />}
						onClick={() => navigate(`${ROUTES.LIBRARY}?list=${BOOKS_LISTS.my_books.value}`)}
						classNames="w-full"
					>
						Go to My Books
					</Button>
				)}
			</div>
		</div>
	)
}

export default Conversions
