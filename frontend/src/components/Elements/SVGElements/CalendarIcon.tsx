const CalendarIcon = ({ color = 'currentColor', classNames = '' }) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width={800}
		height={800}
		viewBox="0 0 24 24"
		fill="none"
		className={classNames}
	>
		<path
			fill={color !== '' ? color : 'currentColor'}
			fillRule="evenodd"
			d="M7 1a1 1 0 0 0-1 1v1H5a3 3 0 0 0-3 3v14a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3h-1V2a1 1 0 1 0-2 0v1H8V2a1 1 0 0 0-1-1Zm9 5V5H8v1a1 1 0 1 1-2 0V5H5a1 1 0 0 0-1 1v3h16V6a1 1 0 0 0-1-1h-1v1a1 1 0 1 1-2 0ZM4 15v-4h4v4H4Zm0 2v3a1 1 0 0 0 1 1h3v-4H4Zm6 0v4h4v-4h-4Zm6 0v4h3a1 1 0 0 0 1-1v-3h-4Zm4-2h-4v-4h4v4Zm-6 0h-4v-4h4v4Z"
			clipRule="evenodd"
		/>
	</svg>
)
export default CalendarIcon
