const PublisherIcon = ({ color = 'currentColor', classNames = '' }) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width={800}
		height={800}
		viewBox="0 0 24 24"
		fill="none"
		className={classNames}
	>
		<path
			stroke={color}
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeWidth={2}
			d="M11 20h10V10a2 2 0 0 0-2-2h-4m-4 8h.01M17 16h.01M7 16h.01M11 12h.01M17 12h.01M7 12h.01M11 8h.01M7 8h.01M15 20V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14h12Z"
		/>
	</svg>
)
export default PublisherIcon
