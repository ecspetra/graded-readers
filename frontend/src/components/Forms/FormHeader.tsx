import type { ReactNode } from 'react'
import LogoIcon from '../Elements/SVGElements/LogoIcon'
import Title from '../Title/Title'

interface FormHeaderProps {
	title: string
	description?: ReactNode
	hasLogo?: boolean
}

const FormHeader = ({ title, description, hasLogo = true }: FormHeaderProps) => (
	<div className="flex flex-col justify-center items-center mb-6 sm:mb-8 text-center">
		{hasLogo && <LogoIcon className="mb-2 w-12" />}
		<Title titleType="h3" as="h1">
			{title}
		</Title>
		{description && <p className="mt-2 text-ink-muted">{description}</p>}
	</div>
)

export default FormHeader
