import * as dotenv from 'dotenv'
dotenv.config()
import express, { Application } from 'express'
import { createServer } from 'http'
import { Server as websocketServer } from 'socket.io'
import { MessageDefinition } from '../../definitions/src/webSocketsApi/message'
import { defaultStimuliDefinitionKeyOptions, StimuliDefinitionKey } from '../../definitions/src/stimuli/_stimuli'
import { RoomDisconnectKey, RoomDefinition, RoomJoinKey } from '../../definitions/src/rooms/room'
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
		roomId: '1',
		isPassengerConnected: false,
		isPilotConnected: false,
	},
	{
		roomId: '2',
		isPassengerConnected: false,
		isPilotConnected: false,
	},
	{
		roomId: '3',
		isPassengerConnected: false,
		isPilotConnected: false,
	},
	{
		roomId: '4',
		isPassengerConnected: false,
		isPilotConnected: false,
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

	socket.on(RoomJoinKey, (sender: string, roomId: string, cb: Function) => {
		socket.join(`${roomId}`)
		// find the correct room based on the array value starting at 0
		const currentRoom = rooms[Number(roomId) - 1]
		// determine if the sender is a PILOT or PASSENGER, set the occupancy value to true, and send back the current room for client side handling
		switch (sender) {
			case 'PASSENGER':
				currentRoom.isPassengerConnected = true
				cb(currentRoom)
				break
			case 'PILOT':
				currentRoom.isPilotConnected = true
				cb(currentRoom)
				break
			default:
				console.error('the argument in the webSocket message does not fit the required params')
		}
		socket.emit('current room occupancy', currentRoom)
	})

	socket.on(RoomDisconnectKey, (sender: string, roomId: string, cb: Function) => {
		socket.leave(roomId)
		const currentRoom = rooms[Number(roomId) - 1]
		switch (sender) {
			case 'PASSENGER':
				currentRoom.isPassengerConnected = false
				break
			case 'PILOT':
				currentRoom.isPilotConnected = false
				break
			default:
				console.error('the argument in the webSocket message does not fit the required params')
		}
		socket.emit('current room occupancy', currentRoom)
	})
})

server.listen(port, () => {
	console.log(`server running on port ${port}`)
})
