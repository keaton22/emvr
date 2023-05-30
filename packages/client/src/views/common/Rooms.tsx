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

	// once the websocket connection is established, get the list of 'rooms' (which includes the room occupancy data)
	useEffect(() => {
		// if the websockets connection has not been established, throw an error
		if (!props.isWebSocketLoaded) {
			console.warn('The WebSockets connection has not been established yet!')
		}
		// if the websockets connection has been established
		else {
			// construct the request
			const outgoingMessage: MessageDefinition<RoomKeyDefinition> = {
				sender: 'PILOT',
				recipient: 'SERVER',
				action: 'LIST',
				payload: {
					// the 'rooms' property on the 'RoomPayloadDefinition' is required, but it's only ever actually
					// utilized by the server (for when the server sends the client the room occupancy data),
					// so we're just going to pass an empty array to shoddily satisfy this requirement
					rooms: [],
				} satisfies RoomPayloadDefinition,
			}
			// send the request
			props.webSocket?.emit(RoomKey, outgoingMessage, (incomingMessage: MessageDefinition<RoomKeyDefinition>) => {
				// update the 'rooms' state with the incoming response data
				setRooms(incomingMessage.payload.rooms)
				console.log('incoming rooms message!', incomingMessage)
			})
			console.log('requesting rooms...')
		}
	}, [props.isWebSocketLoaded])

	// listen for any updates to the 'rooms' occupancy data
	props.webSocket?.on(RoomKey, (message: MessageDefinition<RoomKeyDefinition>) => {
		setRooms(message.payload.rooms)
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
