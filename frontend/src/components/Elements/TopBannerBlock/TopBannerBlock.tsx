const TopBannerBlock = ({ classNames = '' }) => {
	return (
		<div
			className={`relative p-12 left-1/2 -translate-x-1/2 w-full flex justify-center items-center ${classNames}`}
		>
			<div className="w-[728px] h-[90px] bg-slate-blue" />
		</div>
	)
}

export default TopBannerBlock
