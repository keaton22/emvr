export default function BackgroundImage() {
	return (
		<div
			style={{ backgroundImage: 'url(/images/backgroundLines.svg)' }}
			className={`absolute bottom-0 top-0 w-full bg-[size:200%_auto] bg-no-repeat opacity-60 mix-blend-multiply sm:bg-cover `}
		></div>
	)
}
