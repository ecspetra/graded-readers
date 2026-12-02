import { formatTag } from '../../../handlers/bookHandlers'
import { cn } from '../../../lib/cn'
import Label from '../Label/Label'

interface TagsListProps {
	tags: string[]
	className?: string
}

const TagsList = ({ tags, className }: TagsListProps) => (
	<span className={cn('flex flex-wrap justify-start items-start gap-1', className)}>
		{tags.map((tag) => (
			<Label key={tag} labelType="genre">
				{formatTag(tag)}
			</Label>
		))}
	</span>
)

export default TagsList
