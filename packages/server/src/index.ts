import { RoomRequestDefinition } from './../../definitions/src/webSocketsApi/message'
import * as dotenv from 'dotenv'
dotenv.config()
import express, { Application } from 'express'
import { createServer } from 'http'
import { Server as websocketServer } from 'socket.io'
import { MessageDefinition } from '../../definitions/src/webSocketsApi/message'
import { SpeedDefinitionKey } from '../../definitions/src/stimuli/speed'
import { defaultStimuliDefinitionKeyOptions, StimuliDefinitionKey } from '../../definitions/src/stimuli/_stimuli'
import { RoomDefinitionKey, defaultRoomDefinition, RoomDefinitionKeyType } from '../../definitions/src/rooms/room'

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
			let room = String(incomingMessage.room)
			// send the constructed websockets message to the intended 'room' & 'recipient' using the same stimuli type 'key' ('event')
			io.to(`${room}`).emit(event, outgoingMessage)
			console.log(event, outgoingMessage)
		}
	})

	function joinRoom(incomingMessage: RoomRequestDefinition) {
		// If the message doesn't contain data
		if (!incomingMessage) {
			console.error('The websocket message is null')
		} else {
			let currentRoom = incomingMessage.payload.room
			// Join the room linked to the client's incoming message
			socket.join(`${currentRoom}`)
			// Send back a confirmation message to that specific room that the client has joined for testing
            // * On this event, we can set up an listener to notify that someone has joined the room
			io.to(`${currentRoom}`).emit('message', `${currentRoom}`)
		}
	}

	// Incoming message has to be a different type than MessageDefinition to be able to retrieve `incomingMessage.payload.room`
	socket.on(RoomDefinitionKey, (incomingMessage: RoomRequestDefinition) => {
		// If the incoming message doesn't include the right parameter type
		if (!RoomDefinitionKey.includes(RoomDefinitionKey)) {
			console.error('The websockets message parameter is not a valid RoomDefinitionKey type')
		} else {
			switch (incomingMessage.action) {
				case 'REQUEST':
					joinRoom(incomingMessage)
					break
				case 'RESPOND':

				default:
			}

			// * TODO: Add a RESPONSE case & double check error handling then refactor
		}
	})
})

server.listen(port, () => {
	console.log(`server running on port ${port}`)
})
