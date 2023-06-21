import { NextResponse } from 'next/server'
import { OccupancyDefinition, OccupancyKey, OccupancyKeyDefinition } from '~/definitions/occupancy/_occupancy'
import { pusherClient, pusherServer } from '~/lib/pusher'

import { ConnectionKey, ConnectionKeyDefinition } from '~/definitions/connection/_connection'
import { ConnectionVerbDefinition, MessageDefinition, SenderNounDefinition } from '~/definitions/pusherApi/message'
import { RoomDefinition, defaultRoomDefinition } from '~/definitions/room/_room'

let rooms: RoomDefinition[] = [
	{
		id: '1',
		connectedPilotId: defaultRoomDefinition.connectedPilotId,
		connectedPassengerId: defaultRoomDefinition.connectedPassengerId,
	},
	{
		id: '2',
		connectedPilotId: defaultRoomDefinition.connectedPilotId,
		connectedPassengerId: defaultRoomDefinition.connectedPassengerId,
	},
	{
		id: '3',
		connectedPilotId: defaultRoomDefinition.connectedPilotId,
		connectedPassengerId: defaultRoomDefinition.connectedPassengerId,
	},
	{
		id: '4',
		connectedPilotId: defaultRoomDefinition.connectedPilotId,
		connectedPassengerId: defaultRoomDefinition.connectedPassengerId,
	},
]

// let the client (pilot or passenger) connect or disconnect from a room
function updateConnection(
	desiredAction: ConnectionVerbDefinition,
	sender: SenderNounDefinition,
	roomId: string,
	clientId: number,
	callback: (success: boolean) => void
) {
	// track whether this function succeeds or fails
	let success: boolean = false
	// get the index of the 'room' from the 'rooms' array whose 'id' matches the incoming 'roomId'
	let roomIndex: number = rooms.findIndex((room) => room.id === roomId)

	// if no 'room' has a matching 'id', throw an error and bail
	if (roomIndex === -1) {
		console.error(`no 'room' in the 'rooms' array has an 'id' matching '${roomId}'`)
		return
	}
	// update the 'rooms' array based on the connection changes
	switch (sender) {
		// if the incoming client is a pilot
		case 'PILOT':
			switch (desiredAction) {
				// if the incoming client is trying to connect to the room
				case 'CONNECT':
					// if the room already has a pilot in it AND it is not the current client
					if (
						rooms[roomIndex]!.connectedPilotId !== null &&
						rooms[roomIndex]!.connectedPilotId !== clientId
					) {
						// throw an error and prevent the incoming pilot from proceeding
						console.error(
							`A pilot tried to connect to room ${roomId}, but was blocked because there's already a pilot in this room!`
						)
						success = false
					}
					// if the room doesn't have a pilot in it yet
					else {
						// mark this room as being occupied by the incoming pilot and allow them to proceed
						rooms[roomIndex]!.connectedPilotId = clientId
						success = true
					}
					break
				// if the incoming client is trying to disconnect from the room
				case 'DISCONNECT':
                    // ! FIX THIS
					// if the room is occupied by a different pilot OR the room is already empty
					// if (
					// 	rooms[roomIndex]!.connectedPilotId !== clientId
					// 	// ||
					// 	// rooms[roomIndex]!.connectedPilotId === null
					// ) {
					// 	// throw an error (because this pilot doesn't have jurisdiction to make
					// 	// changes in this room) and prevent the outgoing pilot from proceeding
					// 	console.error(
					// 		`A pilot tried to disconnect from room ${roomId}, but was ignored because they weren't in the room to begin with!`
					// 	)
					// 	success = false
					// }
					// // if the current pilot is in the current room
					// else {
						// mark this room as being unoccupied by any pilot and proceed
						rooms[roomIndex]!.connectedPilotId = null
						success = true
					// }
					break
				// if the incoming client does any other action, ignore it
				default:
					break
			}
			break
		// if the incoming client is a passenger
		case 'PASSENGER':
			switch (desiredAction) {
				// if the incoming client is trying to connect to the room
				case 'CONNECT':
					// if the room already has a passenger in it AND it is not the current client
					if (
						rooms[roomIndex]!.connectedPassengerId !== null &&
						rooms[roomIndex]!.connectedPassengerId !== clientId
					) {
						// throw an error and prevent the incoming passenger from proceeding
						console.error(
							`A passenger tried to connect to room ${roomId}, but was blocked because there's already a passenger in this room!`
						)
						success = false
					}
					// if the room doesn't have a passenger in it yet
					else {
						// mark this room as being occupied by the incoming passenger and allow them to proceed
						rooms[roomIndex]!.connectedPassengerId = clientId
                        console.log('client id', clientId)
                        console.log('room passenger Id', rooms[roomIndex]!.connectedPassengerId)

						success = true
					}
					break
				// if the incoming client is trying to disconnect from the room
				case 'DISCONNECT':
                    // ! FIX THIS
					// if the room is occupied by a different passenger OR the room is already empty
					// if (
					// 	rooms[roomIndex]!.connectedPassengerId !== clientId
					// 	//  ||
					// 	// rooms[roomIndex]!.connectedPassengerId === null
					// ) {
					// 	// throw an error (because this passenger doesn't have jurisdiction to make
					// 	// changes in this room) and prevent the outgoing passenger from proceeding
					// 	console.error(
					// 		`A passenger tried to disconnect from room ${roomId}, but was ignored because they weren't in the room to begin with!`
					// 	)
                    //     console.log('client id', clientId)
                    //     console.log('room passenger Id', rooms[roomIndex]!.connectedPassengerId)
					// 	success = false
					// }
					// // if the current passenger is in the current room
					// else {
						// mark this room as being unoccupied by any passenger and proceed
						rooms[roomIndex]!.connectedPassengerId = null
						success = true
					// }
					break
				// if the incoming client does any other action, ignore it
				default:
					break
			}
			break
		// if the incoming client is any other client type, ignore them
		default:
			break
	}

	// if there were no issues with the code above
	if (success) {
		// if the client is trying to connect to the room, go ahead and get them connected
		if (desiredAction === 'CONNECT') {
			// forcefully disconnect from any previous rooms (just in case)
			pusherClient.allChannels().forEach((channel) => {
				pusherClient.unsubscribe(channel.name)
			})

			// console.log('ALL SUBSCRIBED CHANNELS BEFORE ROOM ID CONNECT', pusherClient.allChannels())

			//! join the desired room && send back for the Passenger to use??
			// pusherClient.subscribe('presence-' + roomId)
			// pusherClient.allChannels().forEach((channel) => {
			// 	console.log('ALL SUBSCRIBED CHANNELS AFTER ROOM ID CONNECTION', channel.name)
			// })
		}
		// if the client is trying to disconnect from the room, go ahead and disconnect them
		else if (desiredAction === 'DISCONNECT') {
			// rooms[roomIndex].connectedPilotId = null
			// // leave the current room
			// socket.leave(roomId)
			pusherClient.unsubscribe('presence-' + roomId)
		}
		// ignore any other 'desiredAction' types
	}

	// tell the calling function whether this function ran successfully or not
	callback(success)
}

function createConnectionMessage(incomingMessage: MessageDefinition<ConnectionKeyDefinition>) {
	// create an empty outgoingMessage that we can populate dynamically depending on the message's 'action'
	let outgoingMessage: MessageDefinition<ConnectionKeyDefinition>

	// structure the outgoingMessage differently depending on what the incomingMessage's 'action' was
	switch (incomingMessage.action) {
		// if it's a 'connect', then it's heading back to the original sender for confirmation
		case 'CONNECT':
			outgoingMessage = {
				sender: 'SERVER',
				recipient: incomingMessage.sender,
				action: 'CONNECT',
				payload: {
					roomId: incomingMessage.payload.roomId,
					clientId: incomingMessage.payload.clientId,
				},
			}
			break
		// if it's a 'disconnect', then it's heading back to the original sender for confirmation
		case 'DISCONNECT':
			outgoingMessage = {
				sender: 'SERVER',
				recipient: incomingMessage.sender,
				action: 'DISCONNECT',
				payload: {
					roomId: incomingMessage.payload.roomId,
					clientId: incomingMessage.payload.clientId,
				},
			}
			break
		// else, it's an error
		default:
			console.error("The 'action' sent in the websocket message isn't valid")
			// create a custom error message to send back to the original sender
			outgoingMessage = {
				sender: 'SERVER',
				recipient: incomingMessage.sender,
				action: 'ERROR',
				payload: {
					roomId: incomingMessage.payload.roomId,
					clientId: incomingMessage.payload.clientId,
				},
			}
			break
	}
	return outgoingMessage
}

// convert the 'rooms' type to the 'occupancy' type for delivery to the Rooms page
export function convertRoomsToOccupancy(rooms: RoomDefinition[]): OccupancyDefinition[] {
	return rooms.map((room) => ({
		id: room.id,
		isPilotConnected: room.connectedPilotId !== null,
		isPassengerConnected: room.connectedPassengerId !== null,
	}))
}

function createOccupancyMessage(incomingMessage: MessageDefinition<OccupancyKeyDefinition>) {
	// create an empty outgoingMessage that we can populate dynamically depending on the message's 'action'
	let outgoingMessage: MessageDefinition<OccupancyKeyDefinition>

	// structure the outgoingMessage differently depending on what the incomingMessage's 'action' was
	switch (incomingMessage.action) {
		// if it's a 'list', then it's heading back to the original sender with the 'rooms' array data
		case 'LIST':
			outgoingMessage = {
				sender: 'SERVER',
				recipient: incomingMessage.sender,
				action: 'LIST',
				payload: {
					occupancy: convertRoomsToOccupancy(rooms),
				},
			}
			break
		// else, it's an error
		default:
			console.error("The 'action' sent in the websocket message isn't valid")
			// create a custom error message to send back to the original sender
			outgoingMessage = {
				sender: 'SERVER',
				recipient: incomingMessage.sender,
				action: 'ERROR',
				payload: {
					// pass an empty array to satisfy the 'OccupancyPayloadDefinition' requirements
					occupancy: [],
				},
			}
			break
	}
	return outgoingMessage
}

export async function POST(request: Request) {
	const incomingMessage = await request.json()

	// create an empty variable to hold the response message upon completion of the function
	let responseMessage = {}
	// create a plain-english string whose value is either 'connect'
	// or 'disconnect' (for use with the console messaging)
	const connectionVerb = incomingMessage.action.toLowerCase()
	// create a plain-english string whose value is either 'to' or
	// 'from' (depending on the value of 'connectionVerb')
	const connectionPreposition = connectionVerb === 'connect' ? 'to' : 'from'

	// if the incoming message had an error
	if (incomingMessage.action === 'ERROR') {
		return (responseMessage = NextResponse.json({
            status: 404,
			message: `There was an error with ${connectionVerb}ing ${connectionPreposition} the room!`,
			incomingMessage,
		}))
	} else {
		// otherwise update the connection status for the room
		updateConnection(
			incomingMessage.action,
			incomingMessage.sender,
			incomingMessage.payload.roomId,
			incomingMessage.payload.clientId,
			(wasConnectionUpdateSuccessful) => {
				// if the connection was not succesful
				if (!wasConnectionUpdateSuccessful) {
					// construct an error message to send back to the original sender
					const outgoingMessage: MessageDefinition<ConnectionKeyDefinition> = {
						sender: 'SERVER',
						recipient: incomingMessage.sender,
						action: 'ERROR',
						payload: incomingMessage.payload,
					}
					// send the error message back to the original sender
					return (responseMessage = NextResponse.json({
						status: 404,
						message: `There was an error with ${connectionVerb}ing ${connectionPreposition} the room!`,
						outgoingMessage,
					}))
				}
				// if there were no issues with the connection updates
				else {
					// construct the successful outgoingMessage to trigger the CONNECTION event for the Pilot and Passenger
					const outgoingConnectionMessage = createConnectionMessage(incomingMessage)

					// construct a room 'occupancy' message (this will be sent to the 'Rooms' page to update the room occupancy data)
					const outgoingOccupancyMessage = createOccupancyMessage({
						sender: 'PILOT',
						recipient: 'SERVER',
						action: 'LIST',
						payload: {
							occupancy: convertRoomsToOccupancy(rooms),
						},
					})
					// if the client is trying to connect to the room, go ahead and get them connected
					if (incomingMessage.action === 'CONNECT') {
						// trigger a CONNECTION event that is listened to on the Pilot and Passenger home page
						// that will set their connection state to TRUE and allow them to send and receive messages on the channel
						pusherServer.trigger(ConnectionKey, 'CONNECT', outgoingConnectionMessage)
						// send the outgoingOccupancyMessage to anyone viewing the 'Rooms' page
						pusherServer.trigger(OccupancyKey, 'OCCUPANCY EVENT', outgoingOccupancyMessage)
						// send the outgoingMessage back to the original sender as a confirmation
						return (responseMessage = NextResponse.json({
							status: 200,
							message: `Successfully ${connectionVerb}ed ${connectionPreposition} roomId '${incomingMessage.payload.roomId}'!`,
							outgoingConnectionMessage,
						}))
					}
					// if the client is trying to disconnect from the room, go ahead and disconnect them
					else if (incomingMessage.action === 'DISCONNECT') {
						// trigger a DISCONNECTION event that is listened to on the Pilot and Passenger home page
						// that will set their connection state to FALSE and unsubscribe them from the channel
						pusherServer.trigger(ConnectionKey, 'DISCONNECT', outgoingConnectionMessage)
						// send the outgoingOccupancyMessage to anyone viewing the 'Rooms' page
						pusherServer.trigger(OccupancyKey, 'OCCUPANCY EVENT', outgoingOccupancyMessage)
						// send the outgoingMessage back to the original sender as a confirmation
						return (responseMessage = NextResponse.json({
							status: 200,
							message: `Successfully ${connectionVerb}ed ${connectionPreposition} roomId '${incomingMessage.payload.roomId}'!`,
							outgoingConnectionMessage,
						}))
					}
				}
			}
		)
	}
	// return the response back to the original sender
	return responseMessage
}

export async function GET() {
	return NextResponse.json(convertRoomsToOccupancy(rooms))
}
