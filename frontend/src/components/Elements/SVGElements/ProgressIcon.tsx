const ProgressIcon = ({ color = 'currentColor', classNames = '' }) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width={800}
		height={800}
		fill="none"
		viewBox="0 -0.5 25 25"
		className={classNames}
	>
		<path
			stroke={color}
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeWidth={1.5}
			d="M5.5 18.211V9.737a.784.784 0 0 1 .778-.789h3.111c.433.003.78.356.778.789V5.789A.784.784 0 0 1 10.944 5h3.112c.433.003.78.356.778.789v2.369a.784.784 0 0 1 .778-.789h3.111c.432.004.78.357.777.789v10.053a.784.784 0 0 1-.778.789H6.278a.784.784 0 0 1-.778-.789v0Z"
			clipRule="evenodd"
		/>
		<path
			fill={color}
			d="M9.417 19a.75.75 0 0 0 1.5 0h-1.5Zm1.5-9.263a.75.75 0 0 0-1.5 0h1.5ZM14.083 19a.75.75 0 0 0 1.5 0h-1.5Zm1.5-10.842a.75.75 0 0 0-1.5 0h1.5ZM10.917 19V9.737h-1.5V19h1.5Zm4.666 0V8.158h-1.5V19h1.5Z"
		/>
	</svg>
)
export default ProgressIcon
