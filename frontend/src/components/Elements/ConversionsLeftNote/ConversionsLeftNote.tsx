import { Link } from 'react-router-dom'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import FormMessage from '../FormMessage/FormMessage'

interface ConversionsLeftNoteProps {
	className?: string
}

const ConversionsLeftNote = ({ className }: ConversionsLeftNoteProps) => {
	const { isAccountLoaded, conversionsLeft, conversionsLimit } = useAuth()

	if (!isAccountLoaded) return null

	const hasConversionsLeft = conversionsLeft > 0

	return (
		<FormMessage
			type={hasConversionsLeft ? 'info' : 'warning'}
			className={className}
			message={
				hasConversionsLeft ? (
					`You have ${conversionsLeft} of ${conversionsLimit} free ${conversionsLimit === 1 ? 'conversion' : 'conversions'} left.`
				) : (
					<>
						You have used all {conversionsLimit} free conversions.{' '}
						<Link to={ROUTES.CONVERSIONS} className="underline">
							Learn more
						</Link>
					</>
				)
			}
		/>
	)
}

export default ConversionsLeftNote
