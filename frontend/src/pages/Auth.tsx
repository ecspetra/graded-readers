import React from 'react'
import AuthPageImage from '../components/Elements/SVGElements/AuthPageImage'
import AuthForm from '../components/Forms/AuthForm'

const Auth: React.FC = () => {
	return (
		<div className="relative flex flex-col flex-1 justify-center self-center w-full h-full min-h-full">
			<div className="flex justify-center lg:justify-between items-center gap-8">
				<div className="hidden lg:block">
					<AuthPageImage />
				</div>
				<AuthForm />
			</div>
		</div>
	)
}

export default Auth
