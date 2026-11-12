import React from 'react'
import { formatTag } from '../../../handlers/bookHandlers'
import Label from '../Label/Label'

interface TagsListProps {
	tags: string[]
	classNames?: string
}

const TagsList: React.FC<TagsListProps> = ({ tags, classNames = '' }) => (
	<span className={`flex flex-wrap justify-start items-start gap-x-1 gap-y-1 ${classNames}`}>
		{tags.map((tag) => (
			<Label key={tag} labelType="genre">
				{formatTag(tag)}
			</Label>
		))}
	</span>
)

export default TagsList
