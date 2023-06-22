'use client'
import VisualControlPanel from './VisualControlPanel'
import HapticControlPanel from './HapticControlPanel'
import AudioControlPanel from './AudioControlPanel'
import SpeedSlider from './SpeedSlider'
import { useParams } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'
// import { pusherClient } from '~/lib/pusher'
import { useBackButton, updateConnection } from '~/utils'
import { ConnectionKey, ConnectionKeyDefinition } from '~/definitions/connection/_connection'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { Channel, Members, PresenceChannel } from 'pusher-js'
import PusherClient from 'pusher-js'

// ! TODO: type defs

export default function PilotHome() {
	let isInitialRender = useRef(true)
	const { roomId } = useParams()
	const [isConnected, setIsConnected] = useState<boolean>(false)

	const pusherClient = new PusherClient(process.env.NEXT_PUBLIC_KEY!, {
		cluster: process.env.NEXT_PUBLIC_CLUSTER!,
		forceTLS: true,
		enabledTransports: ['ws'],
		authEndpoint: `api/pusher/auth`,
		auth: { params: { user_type: 'PILOT' } },
	})

	// when the page loads, send a pusher message to the 'connection' endpoint (with instructions to 'connect' to to the 'roomId')
	useEffect(() => {
		// if the roomId is not valid
		if (roomId === undefined) {
			console.warn("The 'roomId' in the URL query parameters is missing or is not a valid string")
		}
		// if the roomId is valid
		else {
			updateConnection(roomId, 'PILOT', 'SERVER', 'CONNECT', (callback) => {
				console.log('callback in pilot!', callback.status)
				if (callback.status === 200) {
					// set the state to TRUE so that the Pilot is allowed to send Pusher updates
					setIsConnected(true)

					const channel = pusherClient.subscribe('presence-' + roomId) as PresenceChannel

					channel.bind('pusher:subscription_succeeded', (members: Members) => {
						console.log('member count after subscription_succeeded', members.count)

						// total subscribed
						const initialMembers: any[] = []

						members.each((member: Record<string, any>) => {
							const user = {
								id: member.id,
								type: member.info.user_type,
							}
							initialMembers.push(user)
						})
						console.log('INITIAL MEMBERS IN ACTIVE LIST', initialMembers)
					})

					// when a new member joins the chat
					channel.bind('pusher:member_added', (member: Record<string, any>) => {
						console.log('updated count after member_added', channel.members)
						console.log('member type!!', member.info.user_type)
						const user = {
							id: member.id,
							type: member.info.user_type,
						}
						console.log('USER', user)
					})

					// when a member leaves the chat
					channel.bind('pusher:member_removed', (member: Record<string, any>) => {
						console.log('updated count after member_removed', channel.members.count)
						const user = {
							id: member.id,
							type: member.info.user_type,
						}
						console.log('USER', user)
					})

					return () => {
						pusherClient.unsubscribe('presence-' + roomId)
					}
				} else {
					console.error('Pusher client connection failed status: ' + callback.status)
				}
			})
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
			updateConnection(roomId, 'PILOT', 'SERVER', 'DISCONNECT', (callback) => {
				console.log('callback in pilot!', callback)
				if (callback.status === 200) {
					// unsubscribe from the room
					pusherClient.unsubscribe('presence-' + roomId)
					setIsConnected(false)
				} else {
					console.error('Pusher client disconnection failed status: ' + callback.status)
				}
			})
		}
	})

	// pusherClient.allChannels().forEach((channel) => console.log('ALL SUBSCRIBED CHANNELS IN PILOT', channel.name))

	// if the roomId is invalid, show the equivalent of a 404 page
	if (roomId === undefined) {
		return <span>Invalid Room</span>
	}
	if (!isConnected) {
		return <h1>Your connection has not been approved! 🛑 </h1>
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
