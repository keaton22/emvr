export default function BackgroundImage() {
	return (
		<div
			style={{ backgroundImage: 'url(/images/backgroundLines.svg)' }}
			className={`absolute h-screen w-full border border-red-300 bg-cover opacity-60 mix-blend-multiply`}
		></div>
	)
}
