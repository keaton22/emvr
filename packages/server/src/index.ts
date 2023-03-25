import * as dotenv from 'dotenv'
dotenv.config()
import express, { Application } from 'express'
import { createServer } from 'http'
import { Server as websocketServer } from 'socket.io'
import { VisualDefinitionKey } from '../../definitions/src/stimuli/visual'
import { HapticDefinitionKey } from '../../definitions/src/stimuli/haptic'
import { MessageDefinition } from '../../definitions/src/webSocketsApi/message'
import { SpeedDefinitionKey } from '../../definitions/src/stimuli/speed'

const app: Application = express()
const port = Number(process.env.PORT)
const server = createServer(app)
const io = new websocketServer(server, {
	cors: {
		origin: 'http://localhost:3000',
		methods: ['GET', 'POST'],
	},
})

app.get('/', (request, response) => {
	response.send('<h1>Hello WebSockets!</h1>')
})

// when a websockets client connects (hits the site)
io.on('connection', (socket) => {
	console.log('client connected!')

	// when a message is received relating to 'haptic' stimuli
	socket.on(HapticDefinitionKey, (message: MessageDefinition) => {
		let nextMessage: MessageDefinition | undefined

		// determine what kind of message to send next
		switch (message.action) {
			// if the last message was a 'request', then forward that 'request' to the 'passenger'
			case 'REQUEST':
				nextMessage = {
					sender: 'SERVER',
					recipient: 'PASSENGER',
					action: 'REQUEST',
					payload: message.payload,
				}
				break

			// if the last message was a 'response', then forward that 'response' to the 'pilot'
			case 'RESPOND':
				nextMessage = {
					sender: 'SERVER',
					recipient: 'PILOT',
					action: 'RESPOND',
					payload: message.payload,
				}
				break

			// if the last message didn't use a valid verb, then throw an error
			default:
				console.error("The 'verb' sent in the websocket message isn't valid")
				break
		}

		// send the appropriate websockets message
		io.emit(HapticDefinitionKey, nextMessage)
	})

	socket.on(VisualDefinitionKey, (message: MessageDefinition) => {
		let nextMessage: MessageDefinition | undefined

		switch (message.action) {
			// if the last message was a 'request', then forward that 'request' to the 'passenger'
			case 'REQUEST':
				nextMessage = {
					sender: 'SERVER',
					recipient: 'PASSENGER',
					action: 'REQUEST',
					payload: message.payload,
				}
				break
			// if the last message was a 'response', then forward that 'response' to the 'pilot'
			case 'RESPOND':
				nextMessage = {
					sender: 'SERVER',
					recipient: 'PILOT',
					action: 'RESPOND',
					payload: message.payload,
				}
				break
			// if the last message didn't use a valid verb, throw an error
			default:
				console.error("The 'verb' sent in the websocket message isn't valid")
				break
		}
		io.emit(VisualDefinitionKey, nextMessage)
	})

	socket.on(SpeedDefinitionKey, (message: MessageDefinition) => {
		let nextMessage: MessageDefinition | undefined

		switch (message.action) {
			case 'REQUEST':
				nextMessage = {
					sender: 'SERVER',
					recipient: 'PASSENGER',
					action: 'REQUEST',
					payload: message.payload
				}
				break
			case 'RESPOND':
				nextMessage = {
					sender: 'SERVER',
					recipient: 'PILOT',
					action: 'RESPOND',
					payload: message.payload
				}
				break
			default:
				console.error("The 'verb' sent in the websocket message isn't valid")
				break
		}
		io.emit(SpeedDefinitionKey, nextMessage)
	})
})

server.listen(port, () => {
	console.log(`server running on port ${port}`)
})
