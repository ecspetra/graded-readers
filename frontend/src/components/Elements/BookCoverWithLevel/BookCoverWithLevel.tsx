import { type GradedVersionSummary } from '../../../types/book'
import BookCover from '../BookCover/BookCover'
import LevelBadge from '../BookLevelBadge/BookLevelBadge'

interface BookCoverWithLevelProps {
	src?: string
	levels: GradedVersionSummary[]
	wrapperClassNames?: string
	coverClassNames?: string
	badgeClassNames?: string
	isBookLevelsUpdated?: boolean
}

const BookCoverWithLevel: React.FC<BookCoverWithLevelProps> = ({
	src,
	levels,
	wrapperClassNames = 'block relative',
	coverClassNames = 'block rounded-2xl',
	badgeClassNames = 'top-[8px] right-[8px] absolute',
	isBookLevelsUpdated = false,
}) => (
	<span className={wrapperClassNames}>
		<BookCover src={src} classNames={coverClassNames} />
		<LevelBadge
			level={levels}
			classNames={badgeClassNames}
			isBookLevelsUpdated={isBookLevelsUpdated}
			isShowBackground={true}
		/>
	</span>
)

export default BookCoverWithLevel
