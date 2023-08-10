'use client'
import { useState } from 'react'
import RoomCard from './RoomCard'
import { roomsData } from '../data'
import { RoomOccupancyDefinition, defaultRoomOccupancyDefinition } from '~/definitions/layout/room'
import { useEffect } from 'react'
import { PresenceChannel } from 'pusher-js'
import { ClientNounDefinition } from '~/definitions/pusherApi/message'
import {
	PresenceChannelMemberUpdateDefinition,
	PresenceChannelResponseDefinition,
} from '~/definitions/pusherApi/request'
import { OccupancyChannelKeyDefinition, OccupancyHomeChannelKey } from '~/definitions/occupancy/_occupancy'
import { createPusherOccupancyClient } from '~/lib/pusher'

export default function Rooms() {
	const [isXrDevice, setIsXrDevice] = useState<boolean | null>()
	const [rooms, setRooms] = useState<RoomOccupancyDefinition[]>([
		defaultRoomOccupancyDefinition,
		defaultRoomOccupancyDefinition,
		defaultRoomOccupancyDefinition,
		defaultRoomOccupancyDefinition,
	])

	// filter through each of the members on the channel and set state accordingly
	function updateOccupancy(
		userType: ClientNounDefinition,
		roomChannel: OccupancyChannelKeyDefinition,
		isUserConnecting: boolean
	) {
		// if the member joining is on the home page, bail (because we don't need to update any state in this case)
		if (roomChannel === OccupancyHomeChannelKey) {
			return
		}

		// get the last character
		const roomChannelLastCharacter = roomChannel.slice(-1)
		const roomIndex = parseInt(roomChannelLastCharacter) - 1

		// update the room occupancy data based on the whether the incoming / outgoing userType and
		// whether or not there's already a user of that same type currently in that room
		setRooms((previousRooms) => {
			// if the room index is not valid or undefined
			if (previousRooms[roomIndex] === undefined) {
				throw new Error(`the current room index is not a valid number or is missing`)
			}

			// create a new array (as not to pollute the old one)
			const updatedRooms: RoomOccupancyDefinition[] = [...previousRooms]

			// create a boolean to show if the member connecting to (or disconnecting from) this room is a pilot or passenger
			const isUserPassenger = userType === 'PASSENGER'
			const isUserPilot = userType === 'PILOT'

			// create some helper variables to track whether or not there's already a pilot or passenger in this room
			const isSomePassengerAlreadyConnected = updatedRooms[roomIndex]!.isPassengerConnected
			const isSomePilotAlreadyConnected = updatedRooms[roomIndex]!.isPilotConnected

			// log various things to the console to make it easier to understand the overall state of the operation
			console.log(
				"is the user 'connecting' or 'disconnecting'?",
				isUserConnecting ? 'connecting' : 'disconnecting'
			)
			console.log('is this user a passenger?', isUserPassenger)
			console.log('is this user a pilot?', isUserPilot)
			console.log('is a passenger already connected?', isSomePassengerAlreadyConnected)
			console.log('is a pilot already connected?', isSomePilotAlreadyConnected)

			// if the incoming / outgoing user is a passenger, determine if they're connecting or disconnecting:
			// - if they're connecting, then 'isPassengerConnected' will implicitly become true (since 'isUserConnecting' is true)
			// - if they're disconnecting, then set 'isPassengerConnected' to true or false (acording to the value of 'isSomePassengerAlreadyConnected')
			const isPassengerConnected = isUserPassenger ? isUserConnecting : isSomePassengerAlreadyConnected

			// if the incoming / outgoing user is a pilot, determine if they're connecting or disconnecting:
			// - if they're connecting, then 'isPilotConnected' will implicitly become true (since 'isUserConnecting' is true)
			// - if they're disconnecting, then set 'isPilotConnected' to true or false (acording to the value of 'isSomePilotAlreadyConnected')
			const isPilotConnected = isUserPilot ? isUserConnecting : isSomePilotAlreadyConnected

			// update the room occupancy data (at the given roomIndex) based on all the logic we performed above
			updatedRooms[roomIndex] = {
				isPassengerConnected: isPassengerConnected,
				isPilotConnected: isPilotConnected,
			}

			console.log('occupancy data updated!', updatedRooms)
			return updatedRooms
		})
	}

	// detect if the user is using an XR device vs. using a "normal" device
	useEffect(() => {
		async function checkXrSessionSupport(): Promise<boolean> {
			// if webXR is not supported on the users browser (safari or firefox), return false
			if (navigator.xr === undefined) {
				console.warn('this device does not support the WebXR specifications')
				return false
			}

			return new Promise<boolean>((resolve, reject) => {
				if (navigator.xr) {
					resolve(navigator.xr.isSessionSupported('immersive-vr'))
				} else {
					console.warn(`this device does not support the 'immersive-vr' session specifications `)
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

	// handle Pusher 'occupancy' channel connectivity
	useEffect(() => {
		// create the Pusher 'occupancy' client and connect to the associated channel
		const pusherOccupancyClient = createPusherOccupancyClient(OccupancyHomeChannelKey, 'USER')
		const pusherOccupancyChannel = pusherOccupancyClient.subscribe(OccupancyHomeChannelKey) as PresenceChannel

		// when the client successfully connects to the 'occupancy' channel
		pusherOccupancyChannel.bind('pusher:subscription_succeeded', (response: PresenceChannelResponseDefinition) => {
			const members = Object.values(response.members)
			console.log("successfully connected to pusher 'occupancy' channel!")
			members.forEach((member) => {
				updateOccupancy(member.userType, member.roomId, true)
			})
		})

		// when a new member joins the 'occupancy' channel
		pusherOccupancyChannel.bind('pusher:member_added', (response: PresenceChannelMemberUpdateDefinition) => {
			console.log(`member added to '${response.info.roomId}'!`, response)
			updateOccupancy(response.info.userType, response.info.roomId, true)
		})

		// when a member leaves the 'occupancy' channel
		pusherOccupancyChannel.bind('pusher:member_removed', (response: PresenceChannelMemberUpdateDefinition) => {
			console.log(`member removed from '${response.info.roomId}'!`, response)
			updateOccupancy(response.info.userType, response.info.roomId, false)
		})

		// unsubscribe from this channel upon leaving the page to ensure multiple connections don't occur for the same client
		return () => {
			pusherOccupancyClient.unsubscribe(OccupancyHomeChannelKey)
		}
	}, [])

	return (
		<div className="grid grid-rows-4 justify-items-center gap-8 md:grid-cols-2 md:grid-rows-2 lg:max-w-[1200px] lg:grid-cols-4 lg:grid-rows-1 lg:gap-5">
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
