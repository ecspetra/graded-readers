import Label from '../../Elements/Label/Label'
import BooksFinishedIcon from '../../Elements/SVGElements/BooksFinishedIcon'
import IconTile from '../../Elements/SVGElements/IconTile'
import Title from '../../Title/Title'
import { MAX_FILE_SIZE_MB } from './useBookUpload'

const UploadPrompt = () => (
	<div className="flex flex-col items-center text-center">
		<IconTile icon={<BooksFinishedIcon />} variant="subtle" size="large" className="mb-4" />
		<Title titleType="h5" as="p">
			<span className="max-sm:hidden">Drag & drop your book here</span>
			<span className="sm:hidden">Choose a book to upload</span>
		</Title>
		<span className="mb-4 font-medium text-ink-muted text-sm">
			<span className="max-sm:hidden">or click to browse local files</span>
			<span className="sm:hidden">Tap to browse your files</span>
		</span>
		<span className="inline-flex flex-wrap justify-center items-center gap-1 font-medium text-ink-muted text-sm">
			Support for <Label labelType="file">EPUB</Label> files up to {MAX_FILE_SIZE_MB}MB
		</span>
	</div>
)

export default UploadPrompt
