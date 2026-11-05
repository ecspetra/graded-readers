import StatisticsItem from '../../Elements/StatisticsItem/StatisticsItem'
import BooksFinishedIcon from '../../Elements/SVGElements/BooksFinishedIcon'
import NewWordsAddedIcon from '../../Elements/SVGElements/NewWordsAddedIcon'

const profileStatistics = [
	{
		title: 'Books Finished',
		icon: <BooksFinishedIcon />,
		backgroundColor: 'royal-lilac',
		iconColor: 'var(--accent)',
		value: 5,
		backgroundIcon: <BooksFinishedIcon gradientColor="var(--accent)" />,
	},
	{
		title: 'New Words Added',
		icon: <NewWordsAddedIcon />,
		backgroundColor: 'sunset-glow',
		iconColor: 'var(--palette-sunset-glow)',
		value: 242,
		backgroundIcon: <NewWordsAddedIcon gradientColor="var(--palette-sunset-glow)" />,
	},
]

const ProfileStatistics: React.FC = () => {
	return (
		<div className="gap-6 grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] mb-12 w-full">
			{profileStatistics.map((item, idx) => (
				<StatisticsItem key={idx} item={item} />
			))}
		</div>
	)
}

export default ProfileStatistics
