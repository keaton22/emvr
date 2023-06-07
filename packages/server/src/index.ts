import * as dotenv from 'dotenv'
dotenv.config()
import express, { Application } from 'express'
import { createServer } from 'http'
import { Socket, Server as websocketServer } from 'socket.io'
import {
	ConnectionVerbDefinition,
	MessageDefinition,
	SenderNounDefinition,
} from '../../definitions/src/webSocketsApi/message'
import { AudioKey } from '../../definitions/src/stimuli/audio'
import { VisualKey } from '../../definitions/src/stimuli/visual'
import { HapticKey } from '../../definitions/src/stimuli/haptic'
import { SpeedKey } from '../../definitions/src/stimuli/speed'
import { StimuliKeyDefinition } from '../../definitions/src/stimuli/_stimuli'
import { ConnectionKeyDefinition, ConnectionKey } from '../../definitions/src/connection/_connection'
import { RoomDefinition, defaultRoomDefinition } from '../../definitions/dist/room/_room'
import { OccupancyDefinition, OccupancyKey, OccupancyKeyDefinition } from '../../definitions/src/occupancy/_occupancy'

const app: Application = express()
const port = Number(process.env.PORT)
const server = createServer(app)
const io = new websocketServer(server, {
	cors: {
		origin: 'http://localhost:3000',
		methods: ['GET', 'POST'],
	},
})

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
	socket: Socket,
	desiredAction: ConnectionVerbDefinition,
	sender: SenderNounDefinition,
	roomId: string,
	clientId: string,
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
					// if the room already has a pilot in it
					if (rooms[roomIndex].connectedPilotId !== null) {
						// throw an error and prevent the incoming pilot from proceeding
						console.error(
							`A pilot tried to connect to room ${roomId}, but was blocked because there's already a pilot in this room!`
						)
						success = false
					}
					// if the room doesn't have a pilot in it yet
					else {
						// mark this room as being occupied by the incoming pilot and allow them to proceed
						rooms[roomIndex].connectedPilotId = clientId
						success = true
					}
					break
				// if the incoming client is trying to disconnect from the room
				case 'DISCONNECT':
					// if the room is occupied by a different pilot
					if (rooms[roomIndex].connectedPilotId !== clientId) {
						// throw an error (because this pilot doesn't have jurisdiction to make
						// changes in this room) and prevent the outgoing pilot from proceeding
						console.error(
							`A pilot tried to disconnect from room ${roomId}, but was ignored because they weren't in the room to begin with!`
						)
						success = false
					}
					// if the current pilot is in the current room
					else {
						// mark this room as being unoccupied by any pilot and proceed
						rooms[roomIndex].connectedPilotId = null
						success = true
					}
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
					// if the room already has a passenger in it
					if (rooms[roomIndex].connectedPassengerId !== null) {
						// throw an error and prevent the incoming passenger from proceeding
						console.error(
							`A passenger tried to connect to room ${roomId}, but was blocked because there's already a passenger in this room!`
						)
						success = false
					}
					// if the room doesn't have a passenger in it yet
					else {
						// mark this room as being occupied by the incoming passenger and allow them to proceed
						rooms[roomIndex].connectedPassengerId = clientId
						success = true
					}
					break
				// if the incoming client is trying to disconnect from the room
				case 'DISCONNECT':
					// if the room is occupied by a different passenger
					if (rooms[roomIndex].connectedPassengerId !== clientId) {
						// throw an error (because this passenger doesn't have jurisdiction to make
						// changes in this room) and prevent the outgoing passenger from proceeding
						console.error(
							`A passenger tried to disconnect from room ${roomId}, but was ignored because they weren't in the room to begin with!`
						)
						success = false
					}
					// if the current passenger is in the current room
					else {
						// mark this room as being unoccupied by any passenger and proceed
						rooms[roomIndex].connectedPassengerId = null
						success = true
					}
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
			rooms.forEach((room) => {
				socket.leave(room.id)
			})
			// join the desired room
			socket.join(roomId)
		}
		// if the client is trying to disconnect from the room, go ahead and disconnect them
		else if (desiredAction === 'DISCONNECT') {
			rooms[roomIndex].connectedPilotId = null
			// leave the current room
			socket.leave(roomId)
		}
		// ignore any other 'desiredAction' types
	}

	// tell the calling function whether this function ran successfully or not
	callback(success)
}

// convert the 'rooms' type to the 'occupancy' type for delivery to the Rooms page
export function convertRoomsToOccupancy(rooms: RoomDefinition[]): OccupancyDefinition[] {
	return rooms.map((room) => ({
		id: room.id,
		isPilotConnected: room.connectedPilotId !== null,
		isPassengerConnected: room.connectedPassengerId !== null,
	}))
}

function createStimuliMessage(stimuliKey: StimuliKeyDefinition, incomingMessage: MessageDefinition<typeof stimuliKey>) {
	// create an empty outgoingMessage that we can populate dynamically depending on the message's 'action'
	let outgoingMessage: MessageDefinition<typeof stimuliKey>

	// structure the outgoingMessage differently depending on what the incomingMessage's 'action' was
	switch (incomingMessage.action) {
		// if it's a 'request', then it came from the 'pilot', and it's going to the 'passenger'
		case 'REQUEST':
			outgoingMessage = {
				sender: 'SERVER',
				recipient: 'PASSENGER',
				action: 'REQUEST',
				payload: incomingMessage.payload,
			}
			break
		// if it's a 'respond', then it came from the 'passenger', and it's going to the 'pilot'
		case 'RESPOND':
			outgoingMessage = {
				sender: 'SERVER',
				recipient: 'PILOT',
				action: 'RESPOND',
				payload: incomingMessage.payload,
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
				payload: incomingMessage.payload,
			}
			break
	}
	return outgoingMessage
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
				},
			}
			break
	}
	return outgoingMessage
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

// when a websockets client connects (hits the site)
io.on('connection', (socket: Socket) => {
	console.log('client connected!')

	// AUDIO
	socket.on(AudioKey, (incomingMessage: MessageDefinition<StimuliKeyDefinition>) => {
		// construct the outgoingMessage
		const outgoingMessage = createStimuliMessage(AudioKey, incomingMessage)
		// send the outgoingMessage
		io.to(`${outgoingMessage.payload.roomId}`).emit(AudioKey, outgoingMessage)
	})

	// VISUAL
	socket.on(VisualKey, (incomingMessage: MessageDefinition<StimuliKeyDefinition>) => {
		// construct the outgoingMessage
		const outgoingMessage = createStimuliMessage(VisualKey, incomingMessage)
		// send the outgoingMessage
		io.to(`${outgoingMessage.payload.roomId}`).emit(VisualKey, outgoingMessage)
	})

	// HAPTICS
	socket.on(HapticKey, (incomingMessage: MessageDefinition<StimuliKeyDefinition>) => {
		// construct the outgoingMessage
		const outgoingMessage = createStimuliMessage(HapticKey, incomingMessage)
		// send the outgoingMessage
		io.to(`${outgoingMessage.payload.roomId}`).emit(HapticKey, outgoingMessage)
	})

	// SPEED
	socket.on(SpeedKey, (incomingMessage: MessageDefinition<StimuliKeyDefinition>) => {
		// construct the outgoingMessage
		const outgoingMessage = createStimuliMessage(SpeedKey, incomingMessage)
		// send the outgoingMessage
		io.to(`${outgoingMessage.payload.roomId}`).emit(SpeedKey, outgoingMessage)
	})

	// CONNECTION
	socket.on(
		ConnectionKey,
		(
			incomingMessage: MessageDefinition<ConnectionKeyDefinition>,
			callback: (outgoingMessage: MessageDefinition<ConnectionKeyDefinition>) => void
		) => {
			// update the client's connection to the server based on the contents of the incomingMessage
			updateConnection(
				socket,
				incomingMessage.action,
				incomingMessage.sender,
				incomingMessage.payload.roomId,
				socket.id,
				(wasConnectionUpdateSuccessful) => {
					// if were any issues with the connection updates
					if (!wasConnectionUpdateSuccessful) {
						// construct an error message to send back to the original sender
						const outgoingMessage: MessageDefinition<ConnectionKeyDefinition> = {
							sender: 'SERVER',
							recipient: incomingMessage.sender,
							action: 'ERROR',
							payload: incomingMessage.payload,
						}
						// send the error message
						callback(outgoingMessage)
					}
					// if there were no issues with the connection updates
					else {
						// construct the outgoingMessage
						const outgoingConnectionMessage = createConnectionMessage(incomingMessage)
						// send the outgoingMessage back to the original sender as a confirmation
						callback(outgoingConnectionMessage)
						console.log(
							`Just sent a 'connection' message to the ${outgoingConnectionMessage.recipient}!`,
							outgoingConnectionMessage
						)
						// construct a room 'occupancy' message (this will be sent to the 'Rooms' page to update the room occupancy data)
						const outgoingOccupancyMessage = createOccupancyMessage({
							sender: 'PILOT',
							recipient: 'SERVER',
							action: 'LIST',
							payload: {
								occupancy: convertRoomsToOccupancy(rooms),
							},
						})
						// send the outgoingOccupancyMessage to anyone viewing the 'Rooms' page
						io.emit(OccupancyKey, outgoingOccupancyMessage)
						console.log("Just sent a room 'occupancy' message to any clients on the 'Rooms' page!")
					}
				}
			)
		}
	)

	// OCCUPANCY
	socket.on(
		OccupancyKey,
		(
			incomingMessage: MessageDefinition<OccupancyKeyDefinition>,
			callback: (outgoingMessage: MessageDefinition<OccupancyKeyDefinition>) => void
		) => {
			// construct the outgoingMessage
			const outgoingMessage = createOccupancyMessage(incomingMessage)
			// send the outgoingMessage back to the original sender as a confirmation
			callback(outgoingMessage)
		}
	)

	// CLIENT DISCONNECTED FROM THE SERVER
	socket.on('disconnect', () => {
		// assume that the disconnected user was a pilot and try to find their room (assuming they were in one)
		const pilotRoom = rooms.find((room) => room.connectedPilotId === socket.id)
		// assume that the disconnected user was a passenger and try to find their room (assuming they were in one)
		const passengerRoom = rooms.find((room) => room.connectedPassengerId === socket.id)

		// if the disconnected client was a pilot and they were in a room
		if (pilotRoom !== undefined) {
			// handle the connection changes for the pilot
			updateConnection(
				socket,
				'DISCONNECT',
				'PILOT',
				pilotRoom.id,
				socket.id,
				(wasConnectionUpdateSuccessful) => {
					// if were any issues with the connection updates
					if (!wasConnectionUpdateSuccessful) {
						// throw an error message
						console.log(
							`A pilot with the ID '${socket.id}' failed to disconnect from room ${pilotRoom.id}!`
						)
					}
					// if there were no issues with the connection updates
					else {
						// construct a room 'occupancy' message (this will be sent to the 'Rooms' page to update the room occupancy data)
						const outgoingOccupancyMessage = createOccupancyMessage({
							sender: 'SERVER',
							recipient: 'ALL_CLIENTS',
							action: 'LIST',
							payload: {
								occupancy: convertRoomsToOccupancy(rooms),
							},
						})
						// send the outgoingOccupancyMessage to anyone viewing the 'Rooms' page
						io.emit(OccupancyKey, outgoingOccupancyMessage)
						console.log("Just sent a room 'occupancy' message to any clients on the 'Rooms' page!")
					}
				}
			)
		}
		// if the disconnected client was a passenger and they were in a room
		else if (passengerRoom !== undefined) {
			// handle the connection changes for the passenger
			updateConnection(
				socket,
				'DISCONNECT',
				'PASSENGER',
				passengerRoom.id,
				socket.id,
				(wasConnectionUpdateSuccessful) => {
					// if were any issues with the connection updates
					if (!wasConnectionUpdateSuccessful) {
						// throw an error message
						console.log(
							`A passenger with the ID '${socket.id}' failed to disconnect from room ${passengerRoom.id}!`
						)
					}
					// if there were no issues with the connection updates
					else {
						// construct a room 'occupancy' message (this will be sent to the 'Rooms' page to update the room occupancy data)
						const outgoingOccupancyMessage = createOccupancyMessage({
							sender: 'SERVER',
							recipient: 'ALL_CLIENTS',
							action: 'LIST',
							payload: {
								occupancy: convertRoomsToOccupancy(rooms),
							},
						})
						// send the outgoingOccupancyMessage to anyone viewing the 'Rooms' page
						io.emit(OccupancyKey, outgoingOccupancyMessage)
						console.log("Just sent a room 'occupancy' message to any clients on the 'Rooms' page!")
					}
				}
			)
		}
		// if the disconnected client wasn't in a room, then we don't have to do anything
	})
})

app.get('/', (request, response) => {
	response.send('<h1>Hello WebSockets!</h1>')
})

server.listen(port, () => {
	console.log(`server running on port ${port}`)
})
