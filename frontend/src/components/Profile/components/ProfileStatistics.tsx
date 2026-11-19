import { useAuth } from '../../../hooks/useAuth'
import StatisticsItem from '../../Elements/StatisticsItem/StatisticsItem'
import BooksFinishedIcon from '../../Elements/SVGElements/BooksFinishedIcon'
import NewWordsAddedIcon from '../../Elements/SVGElements/NewWordsAddedIcon'

const getProfileStatistics = (booksFinished: number, wordsSaved: number) => [
	{
		title: 'Books Finished',
		icon: <BooksFinishedIcon />,
		backgroundColor: 'royal-lilac',
		iconColor: 'var(--accent)',
		value: booksFinished,
		backgroundIcon: <BooksFinishedIcon gradientColor="var(--accent)" />,
	},
	{
		title: 'New Words Added',
		icon: <NewWordsAddedIcon />,
		backgroundColor: 'sunset-glow',
		iconColor: 'var(--palette-sunset-glow)',
		value: wordsSaved,
		backgroundIcon: <NewWordsAddedIcon gradientColor="var(--palette-sunset-glow)" />,
	},
]

const ProfileStatistics: React.FC = () => {
	const { account } = useAuth()
	const statistics = getProfileStatistics(account?.booksFinished ?? 0, account?.wordsSaved ?? 0)

	return (
		// Две колонки, пока блоку профиля хватает 450px, иначе одна на всю ширину
		// (container query по обёртке в pages/Profile.tsx)
		<div className="items-start gap-6 grid grid-cols-1 @min-[540px]:grid-cols-2 mb-12 w-full">
			{statistics.map((item, idx) => (
				<StatisticsItem key={idx} item={item} />
			))}
		</div>
	)
}

export default ProfileStatistics
