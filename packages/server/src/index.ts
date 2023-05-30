import * as dotenv from 'dotenv'
dotenv.config()
import express, { Application } from 'express'
import { createServer } from 'http'
import { Socket, Server as websocketServer } from 'socket.io'
import { MessageDefinition, NounDefinition, RoomPayloadDefinition } from '../../definitions/src/webSocketsApi/message'
import { AudioKey } from '../../definitions/src/stimuli/audio'
import { VisualKey } from '../../definitions/src/stimuli/visual'
import { HapticKey } from '../../definitions/src/stimuli/haptic'
import { SpeedKey } from '../../definitions/src/stimuli/speed'
import { StimuliKeyDefinition } from '../../definitions/src/stimuli/_stimuli'
import { ConnectionKeyDefinition, ConnectionKey } from '../../definitions/src/connection/_connection'
import { RoomDefinition, RoomKey, RoomKeyDefinition, defaultRoomDefinition } from '../../definitions/src/rooms/room'

const app: Application = express()
const port = Number(process.env.PORT)
const server = createServer(app)
const io = new websocketServer(server, {
	cors: {
		origin: 'http://localhost:3000',
		methods: ['GET', 'POST'],
	},
})

const rooms: RoomDefinition[] = [
	{
		id: '1',
		isPassengerConnected: defaultRoomDefinition.isPassengerConnected,
		isPilotConnected: defaultRoomDefinition.isPilotConnected,
	},
	{
		id: '2',
		isPassengerConnected: defaultRoomDefinition.isPassengerConnected,
		isPilotConnected: defaultRoomDefinition.isPilotConnected,
	},
	{
		id: '3',
		isPassengerConnected: defaultRoomDefinition.isPassengerConnected,
		isPilotConnected: defaultRoomDefinition.isPilotConnected,
	},
	{
		id: '4',
		isPassengerConnected: defaultRoomDefinition.isPassengerConnected,
		isPilotConnected: defaultRoomDefinition.isPilotConnected,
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

app.get('/', (request, response) => {
	response.send('<h1>Hello WebSockets!</h1>')
})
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

function createRoomMessage(incomingMessage: MessageDefinition<RoomKeyDefinition>) {
	// create an empty outgoingMessage that we can populate dynamically depending on the message's 'action'
	let outgoingMessage: MessageDefinition<RoomKeyDefinition>

	// structure the outgoingMessage differently depending on what the incomingMessage's 'action' was
	switch (incomingMessage.action) {
		// if it's a 'list', then it's heading back to the original sender with the 'rooms' data
		case 'LIST':
			outgoingMessage = {
				sender: 'SERVER',
				recipient: incomingMessage.sender,
				action: 'LIST',
				payload: {
					rooms: rooms,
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
					// pass an empty array to satisfy the 'RoomPayloadDefinition' requirements
					rooms: [],
				},
			}
			break
	}
	return outgoingMessage
}

// when a websockets client connects (hits the site)
io.on('connection', (socket) => {
	console.log('client connected!')

	// listen for incoming websockets messages
	socket.onAny((event: StimuliDefinitionKey, incomingMessage: MessageDefinition) => {
		// if the stimuli type of the incoming message isn't a valid stimuli type, throw an error
		if (!defaultStimuliDefinitionKeyOptions.includes(event)) {
			console.error("The websockets message 'event' parameter is not a valid StimuliDefinitionKey type")
		}
		// if the stimuli type is valid
		else {
			// construct a new websockets message to send to the 'passenger' or the 'pilot' (depending on who the 'sender' of this message was)
			const outgoingMessage = createMessage(incomingMessage)
			// send the constructed websockets message to the intended 'room' & 'recipient' using the same stimuli type 'key' ('event')
			io.to(`${incomingMessage.roomId}`).emit(event, outgoingMessage)
			console.log(event, outgoingMessage)
		}
	})

	socket.on(RoomActionKey, (action: string, sender: string, roomId: string) => {
		// find the correct room based on the array value starting at 0
		const currentRoom = roomsArray[Number(roomId) - 1]
		switch (action) {
			// determine if the user is joining or disconnecting from a room
			case 'JOIN':
				// first, disconnect from any previous room if not already disconnected
				roomsArray.forEach((room) => {
					socket.leave(room.roomId)
				})
				// then join the room as specified in the URL params
				socket.join(`${roomId}`)
				// determine if the sender is a PILOT or PASSENGER and set the occupancy value to true
				switch (sender) {
					case 'PASSENGER':
						currentRoom.isPassengerConnected = true
						break
					case 'PILOT':
						currentRoom.isPilotConnected = true
						break
					default:
						console.error(
							"the second 'sender' argument in the webSocket message does not fit the required params"
						)
				}
				break
			case 'DISCONNECT':
				// leave the room as specified in the URL params
				socket.leave(roomId)
				switch (sender) {
					case 'PASSENGER':
						currentRoom.isPassengerConnected = false
						break
					case 'PILOT':
						currentRoom.isPilotConnected = false
						break
					default:
						console.error(
							"the second 'sender' argument in the webSocket message does not fit the required params"
						)
				}
				break
			default:
				console.error("the first 'action' argument in the webSocket message does not fit the required params")
		}
		socket.emit('current room occupancy', roomsArray)
	})

	// send a socket message for first render of the room home page
	socket.emit('current room occupancy', roomsArray)
})

server.listen(port, () => {
	console.log(`server running on port ${port}`)
})