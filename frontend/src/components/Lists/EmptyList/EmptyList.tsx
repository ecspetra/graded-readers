import React from 'react'
import { type EmptyListConfig } from '../../Books/model/emptyListsConfig'
import Button from '../../Elements/Button/Button'
import defaultEmptyImage from '../../Elements/SVGElements/EmptyBooksListImage'
import Title from '../../Title/Title'

const EmptyList: React.FC<EmptyListConfig> = ({
	layout = 'large',
	image,
	title = '',
	text = '',
	isShowButton = false,
	buttonText = '',
	onButtonClick = () => {},
	classNames = '',
}) => {
	const isCompactLayout = layout === 'compact'
	const ImageComponent = image?.[isCompactLayout ? 'compact' : 'large'] || defaultEmptyImage

	return (
		<div
			className={` flex flex-col items-center justify-center flex-1 h-full ${isCompactLayout ? 'card p-6' : ''} ${classNames}`}
		>
			<ImageComponent classNames="mb-4" />
			<Title titleType="h5" classNames="mb-1">
				{title}
			</Title>
			{text && <p className="font-medium text-text_secondary_color text-base">{text}</p>}
			{isShowButton && (
				<Button buttonType="primary" onClick={onButtonClick} buttonSize="small" classNames="mt-4">
					{buttonText}
				</Button>
			)}
		</div>
	)
}

export default EmptyList
