import { RoomRequestDefinition } from './../../definitions/src/webSocketsApi/message'
import * as dotenv from 'dotenv'
dotenv.config()
import express, { Application } from 'express'
import { createServer } from 'http'
import { Server as websocketServer } from 'socket.io'
import { MessageDefinition, PauseMessageDefinition } from '../../definitions/src/webSocketsApi/message'
import { defaultStimuliDefinitionKeyOptions, StimuliDefinitionKey } from '../../definitions/src/stimuli/_stimuli'
import { RoomDefinitionKey } from '../../definitions/src/rooms/room'
import { PauseDefinitionKey } from '../../definitions/src/stimuli/pause'

const app: Application = express()
const port = Number(process.env.PORT)
const server = createServer(app)
const io = new websocketServer(server, {
	cors: {
		origin: 'http://localhost:3000',
		methods: ['GET', 'POST'],
	},
})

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
				room: incomingMessage.room,
				payload: incomingMessage.payload,
			}
			break
		// if the last message was a 'response', then forward that 'response' to the 'pilot'
		case 'RESPOND':
			outgoingMessage = {
				sender: 'SERVER',
				recipient: 'PILOT',
				action: 'RESPOND',
				room: incomingMessage.room,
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
			io.to(`${incomingMessage.room}`).emit(event, outgoingMessage)
			console.log(event, outgoingMessage)
		}
	})

	function joinRoom(incomingMessage: RoomRequestDefinition) {
		// If the message doesn't contain data
		if (!incomingMessage.payload.room) {
			console.error('The websocket message does not contain a room')
		} else {
			let currentRoom = incomingMessage.payload.room
			// Join the room linked to the client's incoming message
			socket.join(`${currentRoom}`)
			// Send back a message to the 'room' to confirm the join  & set the current room state on the client side
			io.to(`${currentRoom}`).emit('message', `${currentRoom}`)
		}
	}

	// listen for incoming websocket messages including the RoomDefinitionKey
	socket.on(RoomDefinitionKey, (incomingMessage: RoomRequestDefinition) => {
		// If the incoming message doesn't include the right parameter type
		if (!RoomDefinitionKey.includes(RoomDefinitionKey)) {
			console.error('The websockets message parameter is not a valid RoomDefinitionKey type')
		} else {
			switch (incomingMessage.action) {
				case 'REQUEST':
					joinRoom(incomingMessage)
					break
				// Is there a response in this case?
				case 'RESPOND':
					console.error("The 'action' sent in the websocket message isn't valid for this type of request")
				default:
					console.error("The 'action' sent in the websocket message isn't valid")
					break
			}
		}
	})

	socket.on(PauseDefinitionKey, (incomingMessage: PauseMessageDefinition) => {
		if (!PauseDefinitionKey.includes(PauseDefinitionKey)) {
			console.error('The websockets message parameter is not a valid RoomDefinitionKey type')
		} else {
			socket.emit('pauseState', incomingMessage.payload.isPaused)
		}
	})
})

server.listen(port, () => {
	console.log(`server running on port ${port}`)
})
