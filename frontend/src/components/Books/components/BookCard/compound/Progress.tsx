import React from 'react'
import CustomProgress from '../../../../Elements/CustomProgress/CustomProgress'

type BookCardProgressProps = React.ComponentProps<typeof CustomProgress>

const BookCardProgress: React.FC<BookCardProgressProps> = (props) => {
	return <CustomProgress {...props} />
}

export default BookCardProgress
