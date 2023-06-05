import { InfoCardDefinition } from '@definitions/layout/infoCard'

export function InfoCard({ imageUrl, heading, text }: InfoCardDefinition) {
	return (
		<div className="@container">
			<div
				className={`font-poppins shadow-emvr-inner-shadow grid h-full w-full grid-cols-3 gap-x-4 rounded-2xl bg-white p-6 sm:gap-y-2 sm:max-2xl:grid-cols-1 sm:max-2xl:grid-rows-[100px_50px_1fr] sm:max-2xl:gap-x-0 2xl:gap-x-8 2xl:p-8`}
			>
				<img
					src={imageUrl}
					className="self-center justify-self-center"
				/>
				<h4 className="text-emvr-green-400 row-start-2 text-center text-xs sm:self-center sm:text-base md:text-lg 2xl:text-xl">
					{heading}
				</h4>
				<p className="2xl:led col-span-2 row-span-2 self-center text-left text-[0.75rem] font-normal leading-snug sm:self-start sm:text-sm sm:leading-loose sm:max-2xl:text-center md:text-base md:leading-relaxed lg:leading-loose 2xl:row-span-2 2xl:self-center 2xl:text-lg">
					{text}
				</p>
			</div>
		</div>
	)
}
