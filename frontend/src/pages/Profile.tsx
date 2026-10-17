import FavoritesIcon from '../components/Elements/SVGElements/FavoritesIcon'
import PlayIcon from '../components/Elements/SVGElements/PlayIcon'
import CompactGridBooksList from '../components/Lists/CompactGridBooksList/CompactGridBooksList'
import UserProgressBooksList from '../components/Lists/UserProgressBooksList/UserProgressBooksList'
import ProfileCard from '../components/Profile/components/ProfileCard'
import ProfileStatistics from '../components/Profile/components/ProfileStatistics'

const Profile: React.FC = () => {
	return (
		<div className="z-10 flex justify-between items-start gap-12 mx-auto w-full max-w-5xl">
			<ProfileCard />
			<div className="w-full">
				<ProfileStatistics />
				<UserProgressBooksList
					classNames="mb-12"
					listTitle="Continue Reading"
					icon={<PlayIcon classNames="size-5" />}
				/>
				<CompactGridBooksList
					classNames="mb-12"
					listTitle="Favorites"
					icon={<FavoritesIcon classNames="size-5" />}
				/>
			</div>
		</div>
	)
}

export default Profile
