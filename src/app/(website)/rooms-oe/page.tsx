'use client'
import { useEffect, useState } from 'react'
import { OccupancyDefinition } from '~/definitions/occupancy/_occupancy'
import Link from 'next/link'
import { PresenceChannel } from 'pusher-js'
import PusherClient from 'pusher-js'

export default function Rooms() {
	const [isXrDevice, setIsXrDevice] = useState<boolean | null>()
	const [roomOnePilot, setRoomOnePilot] = useState<boolean>(false)
	const [roomOnePassenger, setRoomOnePassenger] = useState<boolean>(false)
	const [roomTwoPilot, setRoomTwoPilot] = useState<boolean>(false)
	const [roomTwoPassenger, setRoomTwoPassenger] = useState<boolean>(false)
	const [roomThreePilot, setRoomThreePilot] = useState<boolean>(false)
	const [roomThreePassenger, setRoomThreePassenger] = useState<boolean>(false)
	const [roomFourPilot, setRoomFourPilot] = useState<boolean>(false)
	const [roomFourPassenger, setRoomFourPassenger] = useState<boolean>(false)

	const channels: OccupancyDefinition[] = [
		{ id: '1', isPilotConnected: roomOnePilot, isPassengerConnected: roomOnePassenger },
		{ id: '2', isPilotConnected: roomTwoPilot, isPassengerConnected: roomTwoPassenger },
		{ id: '3', isPilotConnected: roomThreePilot, isPassengerConnected: roomThreePassenger },
		{ id: '4', isPilotConnected: roomFourPilot, isPassengerConnected: roomFourPassenger },
	]

	// detect if the user is using an XR device vs. using a "normal" device
	useEffect(() => {
		function checkXrSessionSupport(): Promise<boolean> {
			return new Promise<boolean>((resolve, reject) => {
				if (navigator.xr) {
					resolve(navigator.xr.isSessionSupported('immersive-vr'))
				} else {
					reject(false)
				}
			})
		}
		checkXrSessionSupport()
			.then((xrSessionSupport) => {
				setIsXrDevice(xrSessionSupport)
				console.log('XR Session Support', xrSessionSupport)
			})
			.catch((error) => {
				console.error('Error in checking XR session support', error)
			})
	}, [])

	useEffect(() => {
		// initialize a new pusher client instance with the params of USER for room home page access to presence-channel
		const pusherClient = new PusherClient(process.env.NEXT_PUBLIC_KEY!, {
			cluster: process.env.NEXT_PUBLIC_CLUSTER!,
			forceTLS: true,
			enabledTransports: ['ws'],
			channelAuthorization: {
				endpoint: 'api/pusher/auth',
				transport: 'ajax',
				params: { sender: 'USER', roomId: 'HOME', action: 'CONNECT', recipient: 'SERVER' },
			},
		})

		// subscribe to each channel based on the array of channels provided
		channels.forEach((channel, index) => {
			const presenceChannel = pusherClient.subscribe('presence-' + channel.id) as PresenceChannel

			//! I know theres a better way to refactor this, seeing if you have best practice ideas
            //* TS: don't know how to get rid of the `any` parameter for the members to satisfy the requirements
			presenceChannel.bind('pusher:subscription_succeeded', (members: Record<string, any>) => {
				console.log('initial members after subscription succeeded', members)
				members.each((member: Record<string, any>) => {
					if (member.info.type === 'PASSENGER') {
						switch (index) {
							case 0:
								setRoomOnePassenger(true)
								break
							case 1:
								setRoomTwoPassenger(true)
								break
							case 2:
								setRoomThreePassenger(true)
								break
							case 3:
								setRoomFourPassenger(true)
								break
						}
					} else if (member.info.type === 'PILOT') {
						switch (index) {
							case 0:
								setRoomOnePilot(true)
								break
							case 1:
								setRoomTwoPilot(true)
								break
							case 2:
								setRoomThreePilot(true)
								break
							case 3:
								setRoomFourPilot(true)
								break
						}
					}
				})
			})

			// when a new member joins the chat
			presenceChannel.bind('pusher:member_added', (member: Record<string, any>) => {
				console.log('member added', member)
				if (member.info.type === 'PASSENGER') {
					switch (index) {
						case 0:
							setRoomOnePassenger(true)
							break
						case 1:
							setRoomTwoPassenger(true)
							break
						case 2:
							setRoomThreePassenger(true)
							break
						case 3:
							setRoomFourPassenger(true)
							break
					}
				} else if (member.info.type === 'PILOT') {
					switch (index) {
						case 0:
							setRoomOnePilot(true)
							break
						case 1:
							setRoomTwoPilot(true)
							break
						case 2:
							setRoomThreePilot(true)
							break
						case 3:
							setRoomFourPilot(true)
							break
					}
				}
			})

			// when a member leaves the chat
			presenceChannel.bind('pusher:member_removed', (member: Record<string, any>) => {
				console.log('member removed', member)

				if (member.info.type === 'PASSENGER') {
					switch (index) {
						case 0:
							setRoomOnePassenger(false)
							break
						case 1:
							setRoomTwoPassenger(false)
							break
						case 2:
							setRoomThreePassenger(false)
							break
						case 3:
							setRoomFourPassenger(false)
							break
					}
				} else if (member.info.type === 'PILOT') {
					switch (index) {
						case 0:
							setRoomOnePilot(false)
							break
						case 1:
							setRoomTwoPilot(false)
							break
						case 2:
							setRoomThreePilot(false)
							break
						case 3:
							setRoomFourPilot(false)
							break
					}
				}
			})
		})

		// this has to be outside of array map in order for it to function correctly
		return () => {
			pusherClient.unsubscribe('presence-' + channels[0]!.id)
			pusherClient.unsubscribe('presence-' + channels[1]!.id)
			pusherClient.unsubscribe('presence-' + channels[2]!.id)
			pusherClient.unsubscribe('presence-' + channels[3]!.id)
		}
	}, [channels])

	return (
		<div>
			<h2 id="title">Hi, I am your room page! ⭐</h2>
			{channels.length > 0
				? // if the channels array isn't empty, list the channel 'occupancy' in that array in the UI
				  channels.map((channel, index) => {
						// determine whether this room is open to the current user based on their role (pilot vs. passenger)
						let isRoomOpen = false
						// if the user is a pilot and there is not already a pilot in this room, let the room be open
						if (!isXrDevice && !channel.isPilotConnected) {
							isRoomOpen = true
						}
						// if the user is a passenger and there is not already a passenger in this room, let the room be open
						if (isXrDevice && !channel.isPassengerConnected) {
							isRoomOpen = true
						}
						// in all other cases, this room is closed and not eligible for connection
						// by the current user (because the variable has a default value of 'false')
						return (
							<div
								key={`room${index}`}
								className="mt-5"
							>
								<Link href={`${channel.id}`}>
									<button
										disabled={!isRoomOpen}
										className={isRoomOpen ? '' : 'text-gray-400 line-through'}
									>
										Start Session {channel.id}
									</button>
								</Link>
								<h1>Is Passenger Connected: {channel.isPassengerConnected ? 'true' : 'false'}</h1>
								<h1>Is Pilot Connected: {channel.isPilotConnected ? 'true' : 'false'}</h1>
							</div>
						)
				  })
				: null}
		</div>
	)
}
