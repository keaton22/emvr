export default function BackgroundImage() {
	return (
		<div
			style={{ backgroundImage: 'url(/images/backgroundLines.svg)' }}
			className={`absolute bottom-0 top-0 w-full bg-cover opacity-60 mix-blend-multiply`}
		></div>
	)
}
