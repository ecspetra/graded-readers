import type { ReactNode } from 'react'

interface ContainerProps {
	children: ReactNode
}

const Container = ({ children }: ContainerProps) => (
	<main
		id="main-content"
		className="relative flex flex-col flex-1 mx-auto mt-[76px] lg:mt-[134px] px-4 sm:px-6 lg:px-12 pb-8 lg:pb-12 w-full max-w-7xl min-h-[calc(100dvh-124px)] lg:min-h-[calc(100dvh-182px)]"
	>
		{children}
	</main>
)

export default Container
