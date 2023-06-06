'use client'
import { useEffect, useState } from 'react'
import { OccupancyDefinition, OccupancyKey, OccupancyKeyDefinition } from '~/definitions/occupancy/_occupancy'
// import { MessageDefinition } from '@definitions/webSocketsApi/message'

interface Props {
	// webSocket: Socket | null
	// isWebSocketLoaded: boolean
	// isXrDevice: boolean
}

export default function Rooms(props: Props) {
	const [rooms, setRooms] = useState<OccupancyDefinition[]>([])
	// const [isPilot, setIsPilot] = useState<boolean>(!props.isXrDevice)

	// // once the websocket connection is established, get the list of room 'occupancy' data
	// useEffect(() => {
	// 	// if the websockets connection has not been established, throw an error
	// 	if (!props.isWebSocketLoaded) {
	// 		console.warn('The WebSockets connection has not been established yet!')
	// 	}
	// 	// if the websockets connection has been established
	// 	else {
	// 		// construct the request
	// 		const outgoingMessage: MessageDefinition<OccupancyKeyDefinition> = {
	// 			sender: 'PILOT',
	// 			recipient: 'SERVER',
	// 			action: 'LIST',
	// 			payload: {
	// 				// the 'occupancy' property on the 'OccupancyPayloadDefinition' is required, but it's only ever actually
	// 				// utilized by the server (for when the server sends the client the room 'occupancy' data),
	// 				// so we're just going to pass an empty array to shoddily satisfy this requirement
	// 				occupancy: [],
	// 			},
	// 		}
	// 		// send the request
	// 		props.webSocket?.emit(
	// 			OccupancyKey,
	// 			outgoingMessage,
	// 			(incomingMessage: MessageDefinition<OccupancyKeyDefinition>) => {
	// 				// update the room 'occupancy' state with the incoming response data
	// 				setRooms(incomingMessage.payload.occupancy)
	// 				console.log('incoming occupancy message!', incomingMessage)
	// 			}
	// 		)
	// 		console.log('requesting occupancy data...')
	// 	}
	// }, [props.isWebSocketLoaded])

	// // listen for any updates to the rooms 'occupancy' data
	// props.webSocket?.on(OccupancyKey, (message: MessageDefinition<OccupancyKeyDefinition>) => {
	// 	setRooms(message.payload.occupancy)
	// })

	return (
		<div>
			<h4 id="title">Hi, I am your room page! ⭐</h4>
			{/* {rooms.length > 0
				? // if the rooms 'occupancy' array isn't empty, list the room 'occupancy' in that array in the UI
				  rooms.map((room, index) => {
						// determine whether this room is open to the current user based on their role (pilot vs. passenger)
						let isRoomOpen: boolean = false
						// if the user is a pilot and there is not already a pilot in this room, let the room be open
						if (isPilot && !room.isPilotConnected) {
							isRoomOpen = true
						}
						// if the user is a passenger and there is not already a passenger in this room, let the room be open
						if (!isPilot && !room.isPassengerConnected) {
							isRoomOpen = true
						}
						// in all other cases, this room is closed and not eligible for connection
						// by the current user (because the variable has a default value of 'false')

						return (
							<div
								key={`room${index}`}
								className="mt-5"
							>
								<Link to={`${room.id}`}>
									<button
										disabled={!isRoomOpen}
										className={isRoomOpen ? '' : 'text-gray-400 line-through'}
									>
										Start Session {room.id}
									</button>
								</Link>
								<h1>Is Passenger Connected: {`${room.isPassengerConnected}`}</h1>
								<h1>Is Pilot Connected: {`${room.isPilotConnected}`}</h1>
							</div>
						)
				  })
				: // if the room 'occupancy' array is empty, show a loading state (because we're probably waiting on the 'occupancy' data to load)
				  null} */}
		</div>
	)
}
