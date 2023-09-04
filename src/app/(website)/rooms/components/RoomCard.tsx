import Image from 'next/image'
import RoomIndicator from './RoomIndicator'
import { RoomCardDefinition } from '~/definitions/layout/room'
import RoomLink from './RoomLink'

export default function RoomCard(props: RoomCardDefinition) {
	return (
		// outter wrapper for dynamic drop shadow
		<div className="box-border grid w-full max-w-md grid-cols-2 grid-rows-3 gap-x-4 rounded-[25px] bg-emvr-gray-100 p-4 shadow-[-4px_-4px_8px_0_rgba(255,255,255,0.4),4px_4px_8px_0_rgba(0,0,0,0.1)] min-[418px]:gap-x-6 min-[418px]:p-6 lg:max-w-[275px] lg:grid-cols-1 lg:grid-rows-none lg:gap-5 lg:p-5">
			{/* card heading */}
			<h4 className="col-start-2 self-start justify-self-center font-poppins text-xl font-semibold uppercase text-emvr-gray-500 lg:col-start-auto">
				{props.heading}
			</h4>
			{/* image container */}
			<div className="col-start-1 row-span-full flex h-full w-full max-w-sm items-center justify-center self-center justify-self-center rounded-3xl bg-white shadow-emvr-inner-shadow lg:col-start-auto lg:px-10 lg:py-4">
				<Image
					src={props.imageUrl}
					alt={props.alt}
					width={100}
					height={100}
				/>
			</div>
			{/* session button */}
			<span className="col-start-2 self-center justify-self-center text-xs lg:col-start-auto">
				<RoomLink
					href={props.roomUrl}
					isDisabled={props.isDisabled}
				>
					Start Session
				</RoomLink>
			</span>
			{/* indicator container */}
			<div className="col-start-2 my-4 grid grid-cols-2 gap-1.5 text-[10px] font-semibold uppercase text-emvr-gray-400 lg:col-start-auto lg:w-28 lg:justify-self-end">
				<p className="justify-self-end">pilot:</p>
				<RoomIndicator isOccupied={props.occupancy.isPilotConnected} />
				<p className="justify-self-end">passenger:</p>
				<RoomIndicator isOccupied={props.occupancy.isPassengerConnected} />
			</div>
		</div>
	)
}
