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

// construct a websockets message based on a particular stimuli type
function createMessage(incomingMessage: MessageDefinition): MessageDefinition | undefined {
	let outgoingMessage: MessageDefinition | undefined

	// determine whether this is a 'request' or a 'response'
	switch (incomingMessage.action) {
		// if the last message was a 'request', then forward that 'request' to the 'passenger'
		case 'REQUEST':
			outgoingMessage = {
				sender: 'SERVER',
				recipient: 'PASSENGER',
				action: 'REQUEST',
				roomId: incomingMessage.roomId,
				payload: incomingMessage.payload,
			}
			break
		// if the last message was a 'response', then forward that 'response' to the 'pilot'
		case 'RESPOND':
			outgoingMessage = {
				sender: 'SERVER',
				recipient: 'PILOT',
				action: 'RESPOND',
				roomId: incomingMessage.roomId,
				payload: incomingMessage.payload,
			}
			break
		// if the last message didn't use a valid action, then throw an error
		default:
			console.error("The 'action' sent in the websocket message isn't valid")
			break
	}
	// return the message
	return outgoingMessage
}

app.get('/', (request, response) => {
	response.send('<h1>Hello WebSockets!</h1>')
})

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