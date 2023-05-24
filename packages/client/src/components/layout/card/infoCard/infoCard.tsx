import { InfoCardDefinition } from '@definitions/layout/infoCard'

export function InfoCard({ imageUrl, heading, text }: InfoCardDefinition) {
	return (
		<div className="@container">
			<div
				className={`@md:grid-cols-1 @md:grid-rows-[1fr_28px_1fr] @md:gap-x-0 @md:gap-y-2 font-poppins shadow-emvr-inner-shadow grid h-full w-full grid-cols-3 gap-x-4 rounded-2xl bg-white p-6`}
			>
				<img
					src={imageUrl}
					className="justify-self-center"
				/>
				<h4 className="@md:text-base text-emvr-green-400 row-start-2 text-center text-xs">{heading}</h4>
				<p className="@md:text-sm @md:text-center @md:leading-loose col-span-2 row-span-2 self-center text-left text-[0.75rem] font-normal leading-snug">
					{text}
				</p>
			</div>
		</div>
	)
}
