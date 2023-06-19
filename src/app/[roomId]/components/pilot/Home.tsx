'use client'
import VisualControlPanel from './VisualControlPanel'
import HapticControlPanel from './HapticControlPanel'
import AudioControlPanel from './AudioControlPanel'
import SpeedSlider from './SpeedSlider'
import { useParams } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'
import { pusherClient } from '~/lib/pusher'
import { useBackButton, updateConnection } from '~/utils'
import { ConnectionKey, ConnectionKeyDefinition } from '~/definitions/connection/_connection'
import { MessageDefinition } from '~/definitions/pusherApi/message'

export default function PilotHome() {
	let isInitialRender = useRef(true)
	const { roomId } = useParams()
	const [isConnected, setIsConnected] = useState<boolean>(false)

	// when the page loads, send a pusher message to the 'connection' endpoint (with instructions to 'connect' to to the 'roomId')
	useEffect(() => {
		// if the roomId is not valid
		if (roomId === undefined) {
			console.warn("The 'roomId' in the URL query parameters is missing or is not a valid string")
		}
		// if the roomId is valid
		else {
			updateConnection(roomId, 'PILOT', 'SERVER', 'CONNECT')
		}
	}, [roomId])

	// when leaving the page, send a pusher message to the 'connection' endpoint (with instructions to 'disconnect' from the 'roomId')
	useBackButton(() => {
		// if the roomId is not valid
		if (roomId === undefined) {
			console.warn("The 'roomId' in the URL query parameters is missing or is not a valid string")
		}
		// if the roomId is valid
		else {
			updateConnection(roomId, 'PILOT', 'SERVER', 'DISCONNECT')
			// unsubscribe from the room
			pusherClient.unsubscribe(roomId)
		}
	})

	// create a CONNECTION event listener
	useEffect(() => {
		if (roomId !== undefined) {
			const connectionChannel = pusherClient.subscribe(ConnectionKey)

			// listen for a trigger from the server to connect to the room
			connectionChannel.bind('CONNECT', function (incomingMessage: MessageDefinition<ConnectionKeyDefinition>) {
				// if the incoming message roomId equals the roomId of the params
				if (incomingMessage.payload.roomId === roomId) {
					setIsConnected(true)
				} else {
					console.error('The attempted connection to the room and the URL parameters do not match')
				}
			})

			// listen for a trigger from the server to disconnect from the room
			connectionChannel.bind(
				'DISCONNECT',
				function (incomingMessage: MessageDefinition<ConnectionKeyDefinition>) {
					// once the call is made to connect, set the state of connection to FALSE
					if (incomingMessage.payload.roomId === roomId) {
						setIsConnected(false)
						// unsubscribe from the room
						pusherClient.unsubscribe(roomId)
					} else {
						console.error('The attempted connection to the room and the URL parameters do not match')
					}
				}
			)

			return () => {
				pusherClient.unsubscribe(ConnectionKey)
			}
		}
	}, [isConnected])

	// ! For testing DISCONNECT
	pusherClient.connection.bind('disconnected', () => {
		updateConnection(roomId!, 'PILOT', 'SERVER', 'DISCONNECT')
	})

	// if the roomId is invalid, show the equivalent of a 404 page
	if (roomId === undefined) {
		return <span>Invalid Room</span>
	}

	return (
		<div className="flex flex-col items-center gap-4">
			<h2 className="text-center">Pilot Controls</h2>
			<VisualControlPanel
				roomId={roomId}
				isConnected={isConnected}
			/>
			<AudioControlPanel
				roomId={roomId}
				isConnected={isConnected}
			/>
			<HapticControlPanel
				roomId={roomId}
				isConnected={isConnected}
			/>
			<SpeedSlider
				roomId={roomId}
				isConnected={isConnected}
			/>
		</div>
	)
}
