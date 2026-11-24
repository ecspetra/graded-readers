import type { ComponentProps } from 'react'
import CustomProgress from '../../../../Elements/CustomProgress/CustomProgress'

type BookCardProgressProps = ComponentProps<typeof CustomProgress>

const BookCardProgress = (props: BookCardProgressProps) => {
	return <CustomProgress {...props} />
}

export default BookCardProgress
