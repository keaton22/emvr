import * as dotenv from 'dotenv'
dotenv.config()
import express, { Application } from 'express'
import { createServer } from 'http'
import { Socket, Server as websocketServer } from 'socket.io'
import { MessageDefinition, NounDefinition } from '../../definitions/src/webSocketsApi/message'
import { AudioKey } from '../../definitions/src/stimuli/audio'
import { VisualKey } from '../../definitions/src/stimuli/visual'
import { HapticKey } from '../../definitions/src/stimuli/haptic'
import { SpeedKey } from '../../definitions/src/stimuli/speed'
import { StimuliKeyDefinition } from '../../definitions/src/stimuli/_stimuli'
import { ConnectionKeyDefinition, ConnectionKey } from '../../definitions/src/connection/_connection'
import {
	OccupancyDefinition,
	OccupancyKey,
	OccupancyKeyDefinition,
	defaultOccupancyDefinition,
} from '../../definitions/src/occupancy/_occupancy'

const app: Application = express()
const port = Number(process.env.PORT)
const server = createServer(app)
const io = new websocketServer(server, {
	cors: {
		origin: 'http://localhost:3000',
		methods: ['GET', 'POST'],
	},
})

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
function updateConnection(
	socket: Socket,
	shouldConnect: boolean,
	sender: NounDefinition,
	roomId: string,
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
		case 'PASSENGER':
			// if the incoming passenger wants to join this room, but there's already a passenger
			// in this room, then don't allow the incoming passenger to join this room
			if (shouldConnect === true && rooms[roomIndex].isPassengerConnected === true) {
				console.error(
					`A passenger tried to join room ${roomId}, but was blocked because there's already a passenger in this room!`
				)
				success = false
			}
			// if there is not already a passenger in this room, or if the current passenger is trying
			// to leave the room, then allow the passenger to join or leave the room
			else {
				rooms[roomIndex].isPassengerConnected = shouldConnect
				success = true
			}
			break
		case 'PILOT':
			// if the incoming pilot wants to join this room, but there's already a pilot
			// in this room, then don't allow the incoming pilot to join this room
			if (shouldConnect === true && rooms[roomIndex].isPilotConnected === true) {
				console.error(
					`A pilot tried to join room ${roomId}, but was blocked because there's already a pilot in this room!`
				)
				success = false
			}
			// if there is not already a pilot in this room, or if the current pilot is trying
			// to leave the room, then allow the pilot to join or leave the room
			else {
				rooms[roomIndex].isPilotConnected = shouldConnect
				success = true
			}
			break
		default:
			console.error("the 'sender' argument in the webSocket message is invalid")
			break
	}

	// if there were no issues with the code above
	if (success) {
		// if 'shouldConnect' is true, connect the client to the room
		if (shouldConnect) {
			// forcefully disconnect from any previous rooms (just in case)
			rooms.forEach((room) => {
				socket.leave(room.id)
			})
			// join the desired room
			socket.join(roomId)
		}
		// if 'shouldConnect' is false, disconnect the client from the room
		else {
			// leave the current room
			socket.leave(roomId)
		}
	}

	// tell the calling function whether this function ran successfully or not
	callback(success)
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
					occupancy: rooms,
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
			// create a variable to track whether this message is asking to 'connect' or 'disconnect'
			const shouldConnect = incomingMessage.action === 'CONNECT'
			// update the client's connection to the server based on the contents of the incomingMessage
			updateConnection(
				socket,
				shouldConnect,
				incomingMessage.sender,
				incomingMessage.payload.roomId,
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
								occupancy: rooms,
							},
						})
						// send the outgoingOccupancyMessage to anyone viewing the 'Rooms' page
						io.emit(OccupancyKey, outgoingOccupancyMessage)
						console.log("Just sent a room 'occupancy' message to the any clients on the 'Rooms' page!")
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
})

app.get('/', (request, response) => {
	response.send('<h1>Hello WebSockets!</h1>')
})

server.listen(port, () => {
	console.log(`server running on port ${port}`)
})
