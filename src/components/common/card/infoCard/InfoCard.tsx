import Image from 'next/image'
import { InfoCardDefinition } from '~/definitions/layout/infoCard'

export default function InfoCard({ imageUrl, alt, heading, text }: InfoCardDefinition) {
	return (
		<div className="@container">
			<div
				className={`grid h-full w-full grid-cols-3 gap-x-4 rounded-2xl bg-white p-6 font-poppins shadow-emvr-inner-shadow lg:grid-cols-1`}
			>
				{/* <img
					src={imageUrl}
					className="justify-self-center"
				/> */}
				<Image
					src={'/public/images/accesible-platform.png'}
					alt={alt}
					width={100}
					height={100}
				/>
				<h4 className="row-start-2 text-center text-sm text-emvr-green-400">{heading}</h4>
				<p className="col-span-2 row-span-2 self-center text-left text-xs font-normal leading-snug">{text}</p>
			</div>
		</div>
	)
}
