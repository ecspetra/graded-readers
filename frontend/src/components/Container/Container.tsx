interface ContainerProps {
	children: React.ReactNode
}

const Container: React.FC<ContainerProps> = ({ children }) => {
	return (
		<main className="relative flex flex-col flex-1 mx-auto mt-[134px] px-12 pb-12 w-full max-w-7xl min-h-[calc(100vh-182px)]">
			{children}
		</main>
	)
}

export default Container
