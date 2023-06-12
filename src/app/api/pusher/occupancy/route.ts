import { NextResponse } from 'next/server';
import {
	OccupancyDefinition,
	OccupancyKey,
	OccupancyKeyDefinition,
	defaultOccupancyDefinition,
} from '~/definitions/occupancy/_occupancy'

const rooms: OccupancyDefinition[] = [
	{
		id: '1',
		isPassengerConnected: defaultOccupancyDefinition.isPassengerConnected,
		isPilotConnected: defaultOccupancyDefinition.isPilotConnected,
	},
	{
		id: '2',
		isPassengerConnected: defaultOccupancyDefinition.isPassengerConnected,
		isPilotConnected: defaultOccupancyDefinition.isPilotConnected,
	},
	{
		id: '3',
		isPassengerConnected: defaultOccupancyDefinition.isPassengerConnected,
		isPilotConnected: defaultOccupancyDefinition.isPilotConnected,
	},
	{
		id: '4',
		isPassengerConnected: defaultOccupancyDefinition.isPassengerConnected,
		isPilotConnected: defaultOccupancyDefinition.isPilotConnected,
	},
]

// let the client (pilot or passenger) connect or disconnect from a room
// function updateConnection(
// 	socket: Socket,
// 	shouldConnect: boolean,
// 	sender: NounDefinition,
// 	roomId: string,
// 	callback: (success: boolean) => void
// ) {
// 	// track whether this function succeeds or fails
// 	let success: boolean = false
// 	// get the index of the 'room' from the 'rooms' array whose 'id' matches the incoming 'roomId'
// 	let roomIndex: number = rooms.findIndex((room) => room.id === roomId)

// 	// if no 'room' has a matching 'id', throw an error and bail
// 	if (roomIndex === -1) {
// 		console.error(`no 'room' in the 'rooms' array has an 'id' matching '${roomId}'`)
// 		return
// 	}

// 	// update the 'rooms' array based on the connection changes
// 	switch (sender) {
// 		case 'PASSENGER':
// 			// if the incoming passenger wants to join this room, but there's already a passenger
// 			// in this room, then don't allow the incoming passenger to join this room
// 			if (shouldConnect === true && rooms[roomIndex].isPassengerConnected === true) {
// 				console.error(
// 					`A passenger tried to join room ${roomId}, but was blocked because there's already a passenger in this room!`
// 				)
// 				success = false
// 			}
// 			// if there is not already a passenger in this room, or if the current passenger is trying
// 			// to leave the room, then allow the passenger to join or leave the room
// 			else {
// 				rooms[roomIndex].isPassengerConnected = shouldConnect
// 				success = true
// 			}
// 			break
// 		case 'PILOT':
// 			// if the incoming pilot wants to join this room, but there's already a pilot
// 			// in this room, then don't allow the incoming pilot to join this room
// 			if (shouldConnect === true && rooms[roomIndex].isPilotConnected === true) {
// 				console.error(
// 					`A pilot tried to join room ${roomId}, but was blocked because there's already a pilot in this room!`
// 				)
// 				success = false
// 			}
// 			// if there is not already a pilot in this room, or if the current pilot is trying
// 			// to leave the room, then allow the pilot to join or leave the room
// 			else {
// 				rooms[roomIndex].isPilotConnected = shouldConnect
// 				success = true
// 			}
// 			break
// 		default:
// 			console.error("the 'sender' argument in the webSocket message is invalid")
// 			break
// 	}

// 	// if there were no issues with the code above
// 	if (success) {
// 		// if 'shouldConnect' is true, connect the client to the room
// 		if (shouldConnect) {
// 			// forcefully disconnect from any previous rooms (just in case)
// 			rooms.forEach((room) => {
// 				socket.leave(room.id)
// 			})
// 			// join the desired room
// 			socket.join(roomId)
// 		}
// 		// if 'shouldConnect' is false, disconnect the client from the room
// 		else {
// 			// leave the current room
// 			socket.leave(roomId)
// 		}
// 	}

// 	// tell the calling function whether this function ran successfully or not
// 	callback(success)
// }

// function createOccupancyMessage(incomingMessage: MessageDefinition<OccupancyKeyDefinition>) {
// 	// create an empty outgoingMessage that we can populate dynamically depending on the message's 'action'
// 	let outgoingMessage: MessageDefinition<OccupancyKeyDefinition>

// 	// structure the outgoingMessage differently depending on what the incomingMessage's 'action' was
// 	switch (incomingMessage.action) {
// 		// if it's a 'list', then it's heading back to the original sender with the 'rooms' array data
// 		case 'LIST':
// 			outgoingMessage = {
// 				sender: 'SERVER',
// 				recipient: incomingMessage.sender,
// 				action: 'LIST',
// 				payload: {
// 					occupancy: rooms,
// 				},
// 			}
// 			break
// 		// else, it's an error
// 		default:
// 			console.error("The 'action' sent in the websocket message isn't valid")
// 			// create a custom error message to send back to the original sender
// 			outgoingMessage = {
// 				sender: 'SERVER',
// 				recipient: incomingMessage.sender,
// 				action: 'ERROR',
// 				payload: {
// 					// pass an empty array to satisfy the 'OccupancyPayloadDefinition' requirements
// 					occupancy: [],
// 				},
// 			}
// 			break
// 	}
// 	return outgoingMessage
// }


export async function GET(request: Request) {
    // const data = await request.json()
    // console.log('occupancy data >>> ', data)
    // console.log('rooms', rooms)

    // pusher trigger response
    return NextResponse.json(rooms)
}