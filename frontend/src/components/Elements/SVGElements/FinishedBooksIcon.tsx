const FinishedBooksIcon = ({ color = 'currentColor', classNames = '' }) => {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width={24}
			height={24}
			viewBox="0 0 24 24"
			className={classNames}
		>
			<path
				fill="none"
				stroke={color}
				strokeWidth={2}
				strokeLinecap="round"
				strokeLinejoin="round"
				d="M5 3v18M5 4h16l-4 4 4 4H5"
				className="icon-outline"
			/>

			<path
				fill="none"
				stroke={color}
				strokeWidth={2}
				strokeLinecap="round"
				strokeLinejoin="round"
				d="M5 3v18M5 4h16l-4 4 4 4H5"
				className="gradient"
			/>
		</svg>
	)
}

export default FinishedBooksIcon
