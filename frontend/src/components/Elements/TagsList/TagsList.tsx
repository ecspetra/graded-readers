import React from 'react'
import { type BookTag } from '../../../types/book'
import Label from '../Label/Label'

interface TagsListProps {
	tags: BookTag[]
	classNames?: string
}

const TagsList: React.FC<TagsListProps> = ({ tags, classNames = '' }) => (
	<span className={`flex flex-wrap justify-start items-start gap-x-1 gap-y-1 ${classNames}`}>
		{tags.map((tag) => (
			<Label key={tag.id} labelType="genre">
				{tag.name}
			</Label>
		))}
	</span>
)

export default TagsList
