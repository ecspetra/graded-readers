import Title from '../../components/Title/Title'

const WhatIsGradedReaders = () => {
	return (
		<div className="relative w-full h-full overflow-x-hidden">
			<Title titleType="h1" classNames="leading-[1.5] text-center">
				<span className="font-light">What is </span>Graded
				<span className="text-[#946C74]">Readers</span>?
			</Title>
			<div className="flex justify-center items-stretch gap-10">
				<div className="bg-[#ffffff] max-w-sm px-6 py-5 rounded-3xl">
					<p>
						"His very person and appearance were such as to strike the attention of the most casual
						observer. In height he was rather over six feet, and so excessively lean that he seemed
						to be considerably taller. His eyes were sharp and piercing, and his thin, hawk-like
						nose gave his whole expression an air of alertness and decision."
					</p>
				</div>
				<div className="bg-[#ffffff] max-w-sm px-6 py-5 rounded-3xl">
					<p>
						"He was very tall, a little more than six feet. He was also very thin, which made him
						look even taller. His eyes were sharp and bright, and his thin, pointed nose made him
						look smart and ready for action."
					</p>
				</div>
			</div>
		</div>
	)
}

export default WhatIsGradedReaders
