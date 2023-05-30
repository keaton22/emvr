import { useEffect, useState } from 'react'
import { RoomDefinition, RoomKey, RoomKeyDefinition } from '@definitions/rooms/room'
import { Socket } from 'socket.io-client'
import { Link } from 'react-router-dom'
import { MessageDefinition, RoomPayloadDefinition } from '@definitions/webSocketsApi/message'

interface Props {
	webSocket: Socket | null
	isWebSocketLoaded: boolean
	isXrDevice: boolean
}

export default function Rooms(props: Props) {
	const [rooms, setRooms] = useState<RoomDefinition[]>([])
	const [isPilot, setIsPilot] = useState<boolean>(!props.isXrDevice)

	props.webSocket?.on('current room occupancy', (roomsArray: RoomDefinition[]) => {
		setRoomArray(roomsArray)
		console.log('room data', roomsArray)
	})

	return (
		<div>
			<h4 id="title">Hi, I am your room page! ⭐</h4>
			{/* must reload to see updated status */}
            {/* wont load unless in a ternary expression due to original state before webSocket data gets through */}
			{roomArray ? (
				<>
					<div className="mt-5">
						<Link to={`${roomArray[0].roomId}`}>
							<button>Start Session {roomArray[0].roomId}</button>
						</Link>
						<h1>Is Passenger Connected: {`${roomArray[0].isPassengerConnected}`}</h1>
						<h1>Is Pilot Connected: {`${roomArray[0].isPilotConnected}`}</h1>
					</div>

					<div className="mt-5">
						<Link to={`${roomArray[1].roomId}`}>
							<button>Start Session {roomArray[1].roomId}</button>
						</Link>
						<h1>Is Passenger Connected: {`${roomArray[1].isPassengerConnected}`}</h1>
						<h1>Is Pilot Connected: {`${roomArray[1].isPilotConnected}`}</h1>
					</div>

					<div className="mt-5">
						<Link to={`${roomArray[2].roomId}`}>
							<button>Start Session {roomArray[2].roomId}</button>
						</Link>
						<h1>Is Passenger Connected: {`${roomArray[2].isPassengerConnected}`}</h1>
						<h1>Is Pilot Connected: {`${roomArray[2].isPilotConnected}`}</h1>
					</div>

					<div className="mt-5">
						<Link to={`${roomArray[3].roomId}`}>
							<button>Start Session {roomArray[3].roomId}</button>
						</Link>
						<h1>Is Passenger Connected: {`${roomArray[3].isPassengerConnected}`}</h1>
						<h1>Is Pilot Connected: {`${roomArray[3].isPilotConnected}`}</h1>
					</div>
				</>
			) : // a loading state could be placed here
			null}
		</div>
	)
}
