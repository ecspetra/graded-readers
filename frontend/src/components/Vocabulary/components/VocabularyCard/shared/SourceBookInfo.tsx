import React from 'react'
import MyBooksIcon from '../../../../Elements/SVGElements/MyBooksIcon'

interface SourceBookInfoProps {
	bookName: string
}

const SourceBookInfo: React.FC<SourceBookInfoProps> = ({ bookName }) => (
	<div>
		<div className="flex justify-start items-center mb-2">
			<MyBooksIcon classNames="size-4 mr-2 text-text_secondary_color" />
			<span className="block font-extrabold text-text_secondary_color text-xs uppercase tracking-wider">
				Source book
			</span>
		</div>
		<span className="block font-bold text-base">{bookName}</span>
	</div>
)

export default SourceBookInfo
