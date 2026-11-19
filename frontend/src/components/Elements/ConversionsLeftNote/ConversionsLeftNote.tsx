import { Link } from 'react-router-dom'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import FormMessage from '../FormMessage/FormMessage'

interface ConversionsLeftNoteProps {
	classNames?: string
}

// «Осталось N из 2 бесплатных конвертаций» под формой конвертации
const ConversionsLeftNote: React.FC<ConversionsLeftNoteProps> = ({ classNames = '' }) => {
	const { isAccountLoaded, conversionsLeft, conversionsLimit } = useAuth()

	if (!isAccountLoaded) return null

	const message =
		conversionsLeft > 0 ? (
			<>
				You have {conversionsLeft} of {conversionsLimit} free conversion
				{conversionsLimit === 1 ? '' : 's'} left.
			</>
		) : (
			<>
				You have used all {conversionsLimit} free conversions.&nbsp;
				<Link to={ROUTES.CONVERSIONS} className="underline">
					Learn more
				</Link>
			</>
		)

	return (
		<FormMessage
			type={conversionsLeft > 0 ? 'info' : 'warning'}
			message={message}
			classNames={classNames}
		/>
	)
}

export default ConversionsLeftNote
