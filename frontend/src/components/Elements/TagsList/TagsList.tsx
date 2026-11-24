import { formatTag } from '../../../handlers/bookHandlers'
import Label from '../Label/Label'

interface TagsListProps {
	tags: string[]
	classNames?: string
}

const TagsList = ({ tags, classNames = '' }: TagsListProps) => (
	<span className={`flex flex-wrap justify-start items-start gap-1 ${classNames}`}>
		{tags.map((tag) => (
			<Label key={tag} labelType="genre">
				{formatTag(tag)}
			</Label>
		))}
	</span>
)

export default TagsList
