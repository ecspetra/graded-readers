import { useAuth } from '../../../hooks/useAuth'
import StatisticsItem, {
	type StatisticsItemData,
} from '../../Elements/StatisticsItem/StatisticsItem'
import BooksFinishedIcon from '../../Elements/SVGElements/BooksFinishedIcon'
import NewWordsAddedIcon from '../../Elements/SVGElements/NewWordsAddedIcon'

const getProfileStatistics = (booksFinished: number, wordsSaved: number): StatisticsItemData[] => [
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

const ProfileStatistics = () => {
	const { account } = useAuth()
	const statistics = getProfileStatistics(account?.booksFinished ?? 0, account?.wordsSaved ?? 0)

	return (
		<div className="items-start gap-6 grid grid-cols-1 @min-[540px]:grid-cols-2 mb-12 w-full">
			{statistics.map((item) => (
				<StatisticsItem key={item.title} item={item} />
			))}
		</div>
	)
}

export default ProfileStatistics
