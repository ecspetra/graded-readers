import CustomProgress from '../../../../Elements/CustomProgress/CustomProgress'
import BookCardAuthors from './Authors'
import BookCardBody from './Body'
import BookCardCover from './Cover'
import BookCardCoverImage from './CoverImage'
import BookCardLevelBadge from './LevelBadge'
import BookCardRoot from './Root'
import BookCardTags from './Tags'
import BookCardTitle from './Title'

const BookCardParts = {
	Root: BookCardRoot,
	Cover: BookCardCover,
	CoverImage: BookCardCoverImage,
	LevelBadge: BookCardLevelBadge,
	Body: BookCardBody,
	Tags: BookCardTags,
	Title: BookCardTitle,
	Authors: BookCardAuthors,
	Progress: CustomProgress,
}

export default BookCardParts
