import React from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/Elements/Button/Button'
import NotFoundIcon from '../components/Elements/SVGElements/NotFoundIcon'
import Title from '../components/Title/Title'
import { ROUTES } from '../constants/routes'

const NotFound: React.FC = () => {
	const navigate = useNavigate()

	return (
		<div className="relative flex flex-col flex-1 justify-center items-center self-center w-full h-full min-h-full">
			<NotFoundIcon classNames="w-[150px] mb-6" />
			<Title titleType="h4" classNames="text-center !mb-6">
				Page not found
			</Title>
			<Button buttonType="text" onClick={() => navigate(ROUTES.LIBRARY)} classNames="w-full">
				Go to Home
			</Button>
		</div>
	)
}

export default NotFound
