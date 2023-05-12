import { Button } from '../../button/Button'
import { RoomIndicator } from './RoomIndicator'
import { RoomCardDefinition } from '@definitions/layout/room'

export function RoomCard(props: RoomCardDefinition) {
	return (
		<div className="shadow-emvr-box-shadow flex flex-col items-center gap-6 rounded-[25px] p-8">
			<h4 className="font-poppins text-emvr-gray-500 text-xl font-semibold uppercase">{props.title}</h4>
			<div className="shadow-emvr-inner-shadow rounded-3xl bg-white">
				<img
					src={props.imageUrl}
					alt={props.alt}
				/>
			</div>
			<Button
				intent={'primary'}
				size={'fullWidth'}
			>
				Start Session
			</Button>
			<div className="text-emvr-gray-400 grid w-full grid-cols-[1fr_20px] gap-1 text-[10px] font-semibold uppercase">
				<p className="justify-self-end">pilot:</p>
				<RoomIndicator isOccupied={props.occupancy.isPilotConnected} />
				<p className="justify-self-end">passenger:</p>
				<RoomIndicator isOccupied={props.occupancy.isPassegnerConnected} />
			</div>
		</div>
	)
}
