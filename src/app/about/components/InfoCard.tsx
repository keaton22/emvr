import Image from 'next/image'
import { InfoCardDefinition } from '~/definitions/layout/infoCard'

export default function InfoCard(props: InfoCardDefinition) {
	return (
		<div
			className="@container"
			key={props.id}
		>
			<div
				className={`grid h-full w-full grid-cols-3 gap-x-4 gap-y-6 rounded-2xl bg-white p-6 font-poppins shadow-emvr-inner-shadow lg:grid-cols-1 lg:justify-items-center lg:gap-5`}
			>
				<span className="justify-self-center">
					<Image
						key={props.id}
						src={props.imageUrl}
						alt={props.alt}
						width={100}
						height={100}
					/>
				</span>
				<h4 className="row-start-2 text-center text-xs text-emvr-green-400 md:text-base lg:text-lg lg:font-semibold">
					{props.heading}
				</h4>
				<p className="col-span-2 row-span-2 self-center text-left text-xs font-normal leading-snug lg:text-center lg:leading-6">
					{props.body}
				</p>
			</div>
		</div>
	)
}
