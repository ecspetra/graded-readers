const FinishIcon = ({ color = 'currentColor', classNames = '' }) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width={800}
		height={800}
		viewBox="0 0 91 91"
		className={classNames}
		fill={color}
	>
		<path
			fill="rgb(var(--color-light-stone))"
			d="M45.5 83.417c20.941 0 37.917-5.942 37.917-13.271 0-7.33-16.976-13.271-37.916-13.271-20.941 0-37.917 5.942-37.917 13.27 0 7.33 16.976 13.272 37.917 13.272Z"
			opacity={0.5}
		/>
		<rect width={6} height={66} x={31} y={5} fill="rgb(var(--color-royal-lilac))" rx={3} />
		<path fill="rgb(var(--color-royal-lilac))" d="M82.5 11.5H37v25h45.5L72.5 24l10-12.5Z" />
	</svg>
)
export default FinishIcon
