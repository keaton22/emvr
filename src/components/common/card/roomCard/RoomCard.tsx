import Image from 'next/image'
import Button from '../../Button'
import { RoomIndicator } from './RoomIndicator'
import { RoomCardDefinition } from '~/definitions/layout/room'

export default function RoomCard(props: RoomCardDefinition) {
	return (
		<div className="shadow-emvr-box-shadow box-border grid w-full max-w-md grid-cols-2 grid-rows-3 gap-x-4 rounded-[25px] p-4 min-[418px]:gap-x-6 min-[418px]:p-6 lg:grid-cols-1 lg:grid-rows-none lg:gap-5 lg:p-5">
			<h4 className="font-poppins text-emvr-gray-500 col-start-2 self-start justify-self-center text-xl font-semibold uppercase lg:col-start-auto">
				{props.heading}
			</h4>
			<div className="shadow-emvr-inner-shadow col-start-1 row-span-full flex h-full w-full max-w-sm items-center justify-center self-center justify-self-center rounded-3xl bg-white lg:col-start-auto lg:px-10 lg:py-4">
				<Image
					src={props.imageUrl}
					alt={props.alt}
					width={100}
					height={100}
				/>
			</div>
			<span className="col-start-2 self-center justify-self-center text-xs lg:col-start-auto">
				<Button
					intent={'primary'}
					size={'fullWidth'}
				>
					Start Session
				</Button>
			</span>
			<div className="text-emvr-gray-400 col-start-2 my-4 grid grid-cols-2 gap-1.5 text-[10px] font-semibold uppercase lg:col-start-auto lg:w-28 lg:justify-self-end">
				<p className="justify-self-end">pilot:</p>
				<RoomIndicator isOccupied={props.occupancy.isPilotConnected} />
				<p className="justify-self-end">passenger:</p>
				<RoomIndicator isOccupied={props.occupancy.isPassegnerConnected} />
			</div>
		</div>
	)
}
