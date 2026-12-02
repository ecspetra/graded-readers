export const openInNewTab = (url: string | null | undefined) => {
	if (url) window.open(url, '_blank', 'noopener,noreferrer')
}

export const downloadBlob = (blob: Blob, fileName: string) => {
	const url = URL.createObjectURL(blob)
	const link = document.createElement('a')
	link.href = url
	link.download = fileName
	document.body.append(link)
	link.click()
	link.remove()
	setTimeout(() => URL.revokeObjectURL(url), 0)
}
