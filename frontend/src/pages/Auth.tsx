import AuthPageImage from '../components/Elements/SVGElements/AuthPageImage'
import AuthForm from '../components/Forms/AuthForm'

const Auth = () => (
	<div className="relative flex flex-col flex-1 justify-center self-center py-4 w-full">
		<div className="flex justify-center lg:justify-between items-center gap-8">
			<div className="max-lg:hidden" aria-hidden="true">
				<AuthPageImage />
			</div>
			<AuthForm />
		</div>
	</div>
)

export default Auth
