'use client'
import { useState } from 'react'
import RoomCard from './RoomCard'
import { roomsData } from '../data'
import { RoomOccupancyDefinition, defaultRoomOccupancyDefinition } from '~/definitions/layout/room'
import { useEffect } from 'react'
import { PresenceChannel } from 'pusher-js'
import PusherClient from 'pusher-js'
import { ClientNounDefinition } from '~/definitions/pusherApi/message'

interface PresenceChannelMemberUpdateDefinition {
	info: PresenceChannelMemberInfoDefinition
}

interface PresenceChannelMemberInfoDefinition {
	type: ClientNounDefinition
    roomId: string
}

interface PresenceChannelMemberDefinition {
	[id: string]: PresenceChannelMemberInfoDefinition
}

interface PresenceChannelResponseDefinition {
	members: Record<string, PresenceChannelMemberInfoDefinition>
}

export default function Rooms() {
	const [isXrDevice, setIsXrDevice] = useState<boolean | null>()
	const [rooms, setRooms] = useState<RoomOccupancyDefinition[]>([
		defaultRoomOccupancyDefinition,
		defaultRoomOccupancyDefinition,
		defaultRoomOccupancyDefinition,
		defaultRoomOccupancyDefinition,
	])

	// filter through each of the members on the channel and set state accordingly
	function setPresenceData(memberType: ClientNounDefinition, roomIndex: string) {

        if (roomIndex === 'HOME') {
            console.log('home index returned', roomIndex)
            return
        } 
        const currentRoomIndex: number = (Number(roomIndex)-1)
        console.log('currentRoomIndex: ', currentRoomIndex)

		//
		const isMemberPassenger = memberType === 'PASSENGER'
		const isMemberPilot = memberType === 'PILOT'

		//
		setRooms((previousRooms) => {
			//
			if (previousRooms[currentRoomIndex] === undefined) {
				throw new Error('')
			}

			//
			const isPassengerConnected = previousRooms[currentRoomIndex]!.isPassengerConnected || isMemberPassenger
			const isPilotConnected = previousRooms[currentRoomIndex]!.isPilotConnected || isMemberPilot

			console.log('is a passenger already connected', previousRooms[currentRoomIndex]!.isPassengerConnected)
			console.log('is the new member a passenger', isMemberPassenger)
			console.log('is a pilot already connected', previousRooms[currentRoomIndex]!.isPilotConnected)
			console.log('is the new member a pilot', isMemberPilot)

			//
			previousRooms[currentRoomIndex] = {
				isPilotConnected: isPilotConnected,
				isPassengerConnected: isPassengerConnected,
			}
			console.log('presence data:', previousRooms)
			//
			return previousRooms
		})
	}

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
				console.error('error in checking XR session support', error)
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

        const presenceChannel = pusherClient.subscribe('presence-occupancy') as PresenceChannel

        presenceChannel.bind('pusher:subscription_succeeded', (response: PresenceChannelResponseDefinition) => {
            const members = Object.values(response.members)
            console.log('initial members after subscription succeeded', members)
            members.forEach((member) => {
                setPresenceData(member.type, member.roomId)
            })
        })

        // when a new member joins the chat
        presenceChannel.bind('pusher:member_added', (response: PresenceChannelMemberUpdateDefinition) => {
            console.log('member added', response)
            setPresenceData(response.info.type, response.info.roomId)
        })

        // when a member leaves the chat
        presenceChannel.bind('pusher:member_removed', (response: PresenceChannelMemberUpdateDefinition) => {
            console.log('member removed', response)
            setPresenceData(response.info.type, response.info.roomId)
        })

		// unsubscribe from this channel upon leaving the page to ensure multiple connections don't occur for the same client
		return () => {
			pusherClient.unsubscribe('presence-occupancy')
		}
	}, [])

	return (
		<div className="grid grid-rows-4 justify-items-center gap-8 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-1 lg:gap-5">
			{rooms.length > 0
				? // if the channels array isn't empty, list the channel 'occupancy' in that array in the UI
				  rooms.map((room, index) => {
						// determine whether this room is open to the current user based on their role (pilot vs. passenger)
						let isRoomOpen = false
						// if the user is a pilot and there is not already a pilot in this room, let the room be open
						if (!isXrDevice && !room.isPilotConnected) {
							isRoomOpen = true
						}
						// if the user is a passenger and there is not already a passenger in this room, let the room be open
						if (isXrDevice && !room.isPassengerConnected) {
							isRoomOpen = true
						}
						// in all other cases, this room is closed and not eligible for connection
						// by the current user (because the variable has a default value of 'false')
						return (
							<RoomCard
								key={index}
								heading={roomsData[index]!.heading}
								imageUrl={roomsData[index]!.imageUrl}
								alt={roomsData[index]!.alt}
								roomUrl={roomsData[index]!.roomUrl}
								occupancy={room}
								isDisabled={!isRoomOpen}
							/>
						)
				  })
				: null}
		</div>
	)
}
