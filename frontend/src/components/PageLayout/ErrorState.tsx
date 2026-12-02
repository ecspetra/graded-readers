import Button from '../Elements/Button/Button'
import Title from '../Title/Title'

interface ErrorStateProps {
	title: string
	text?: string
	onRetry?: () => void
}

const ErrorState = ({ title, text, onRetry }: ErrorStateProps) => (
	<div className="flex flex-col flex-1 justify-center items-center mx-auto mt-10 px-2 max-w-xl text-center">
		<Title titleType="h4" as="h1" className="mb-2">
			{title}
		</Title>
		{text && <p className="mb-6 font-medium text-ink-muted">{text}</p>}
		{onRetry && (
			<Button variant="default" onClick={onRetry}>
				Try again
			</Button>
		)}
	</div>
)

export default ErrorState
