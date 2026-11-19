import FavoritesIcon from '../components/Elements/SVGElements/FavoritesIcon'
import PlayIcon from '../components/Elements/SVGElements/PlayIcon'
import CompactGridBooksList from '../components/Lists/CompactGridBooksList/CompactGridBooksList'
import UserProgressBooksList from '../components/Lists/UserProgressBooksList/UserProgressBooksList'
import ProfileCard from '../components/Profile/components/ProfileCard'
import ProfileStatistics from '../components/Profile/components/ProfileStatistics'

const Profile: React.FC = () => {
	return (
		<div className="z-10 flex flex-wrap justify-between items-start gap-8 lg:gap-12 mx-auto w-full max-w-5xl">
			<ProfileCard />
			{/* Колонка стоит рядом с карточкой профиля, пока ей хватает 450px, иначе уходит под неё.
			    grow-[999] забирает всё свободное место, поэтому рядом карточка остаётся ~320px,
			    а после переноса растягивается на всю ширину. min() не даёт вылезти за экран
			    на телефоне. Это же контейнер для колонок ProfileStatistics */}
			<div className="@container grow-[999] basis-[440px] min-w-[min(440px,100%)]">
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
