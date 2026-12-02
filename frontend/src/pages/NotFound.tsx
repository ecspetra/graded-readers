import ButtonLink from '../components/Elements/Button/ButtonLink'
import NotFoundIcon from '../components/Elements/SVGElements/NotFoundIcon'
import CenteredPage from '../components/PageLayout/CenteredPage'
import Title from '../components/Title/Title'
import { ROUTES } from '../constants/routes'

const NotFound = () => (
	<CenteredPage>
		<NotFoundIcon className="mb-6 w-[150px]" />
		<Title titleType="h4" as="h1" className="mb-6">
			Page not found
		</Title>
		<ButtonLink to={ROUTES.LIBRARY} variant="text">
			Go to Home
		</ButtonLink>
	</CenteredPage>
)

export default NotFound
