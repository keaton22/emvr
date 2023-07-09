export default function Custom404() {
	return (
		<div className="absolute left-1/2 top-1/2 flex -translate-x-2/4 -translate-y-2/4 flex-col items-center gap-4 text-center">
			<h1 className="text-8xl font-extrabold leading-none text-emvr-green-100 [text-shadow:_-6px_-4px_15px_#FFFFFF,_4px_4px_15px_#C3C3C3] sm:text-[165px]">
				404
			</h1>
			<h2 className="font-poppins text-xl font-semibold uppercase tracking-widest text-emvr-gray-400">
				page not found
			</h2>
			<div className="max-w-[392px]">
				<p className="font-poppins text-sm font-semibold tracking-wider text-emvr-gray-400">
					Looks like you&apos;ve followed a broken link or entered a URL that doesn&apos;t exist on this site.
				</p>
			</div>
			<a
				href="/"
				className="w-56 rounded-full bg-emvr-green-400 px-8 py-4 font-poppins text-base font-semibold uppercase tracking-widest text-white shadow-emvr-box-shadow hover:bg-emvr-green-500"
			>
				back to home
			</a>
		</div>
	)
}
