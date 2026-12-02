import { useAuth } from '../../../hooks/useAuth'
import StatisticsItem, {
	type StatisticsItemData,
} from '../../Elements/StatisticsItem/StatisticsItem'
import BooksFinishedIcon from '../../Elements/SVGElements/BooksFinishedIcon'
import NewWordsAddedIcon from '../../Elements/SVGElements/NewWordsAddedIcon'

const ProfileStatistics = () => {
	const { account } = useAuth()

	const statistics: StatisticsItemData[] = [
		{
			title: 'Books Finished',
			value: account?.booksFinished ?? 0,
			tone: 'royal-lilac',
			Icon: BooksFinishedIcon,
		},
		{
			title: 'New Words Added',
			value: account?.wordsSaved ?? 0,
			tone: 'sunset-glow',
			Icon: NewWordsAddedIcon,
		},
	]

	return (
		<div className="items-start gap-4 sm:gap-6 grid grid-cols-1 @min-[540px]:grid-cols-2 mb-12 w-full">
			{statistics.map((item) => (
				<StatisticsItem key={item.title} item={item} />
			))}
		</div>
	)
}

export default ProfileStatistics
