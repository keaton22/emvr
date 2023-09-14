'use client'
import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import VisualControlPanel from './VisualControlPanel'
import HapticControlPanel from './HapticControlPanel'
import AudioControlPanel from './AudioControlPanel'
import SpeedControlPanel from './SpeedControlPanel'
import { ConnectionChannelKeyDefinition, ConnectionChannelKeys } from '~/definitions/connection/_connection'
import PusherClient, { PresenceChannel } from 'pusher-js'
import PrivateChannel from 'pusher-js/types/src/core/channels/private_channel'
import { OccupancyHomeChannelKey } from '~/definitions/occupancy/_occupancy'
import { createPusherConnectionClient, createPusherOccupancyClient } from '~/lib/pusher'
import BackgroundImage from '~/components/BackgroundImage'
import Image from 'next/image'
import Button from '~/components/Button'
import MenuButton from './MenuButton'
import { defaultAudioDefinition } from '~/definitions/stimuli/audio'
import { defaultVisualDefinition } from '~/definitions/stimuli/visual'
import { defaultHapticDefinition } from '~/definitions/stimuli/haptic'
import { defaultSpeedDefinition } from '~/definitions/stimuli/speed'

export default function PilotHome() {
	const isInitialRender = useRef(true)
	const params = useParams() as Record<string, string>
	const [isPaused, setIsPaused] = useState<boolean>(defaultSpeedDefinition.isPaused)
	const [isAudioDisabled, setIsAudioDisabled] = useState<boolean>(defaultAudioDefinition.isDisabled)
	const [isVisualDisabled, setIsVisualDisabled] = useState<boolean>(defaultVisualDefinition.isDisabled)
	const [isHapticDisabled, setIsHapticDisabled] = useState<boolean>(defaultHapticDefinition.isDisabled)
	const [isEveryStimuliDisabled, setIsEveryStimuliDisabled] = useState<boolean>(true)
	const [pusherConnectionClient, setPusherConnectionClient] = useState<PusherClient>()
	const [pusherOccupancyClient, setPusherOccupancyClient] = useState<PusherClient>()
	const [pusherConnectionChannel, setPusherConnectionChannel] = useState<PrivateChannel>()
	const [pusherOccupancyChannel, setPusherOccupancyChannel] = useState<PresenceChannel>()
	const [connectionChannelName, setConnectionChannelName] = useState<ConnectionChannelKeyDefinition>()
	const [hasConnectionErrorOccurred, setHasConnectionErrorOccurred] = useState(false)

	// watch for updates to the stimuli disabled states
	useEffect(() => {
		// if every stimuli becomes disabled, set 'isEveryStimuliDisabled' to true
		if (isAudioDisabled && isVisualDisabled && isHapticDisabled) {
			setIsEveryStimuliDisabled(true)
			// go ahead and forcibly 'pause' the 'play / pause' button too
			setIsPaused(true)
		}
		// if at least one stimuli becomes enabled, set 'isEveryStimuliDisabled' to false
		else {
			setIsEveryStimuliDisabled(false)
		}
	}, [isAudioDisabled, isVisualDisabled, isHapticDisabled])

	// watch for updates to the 'params.roomId'
	useEffect(() => {
		if (params.roomId === undefined) {
			throw new Error(`the 'roomId' in the URL query parameters is missing or is not a valid string`)
		}

		// create a variable of the full name of the room channel and
		// asset that it's somewhere between "private-1" and "private-4"
		setConnectionChannelName(`private-${params.roomId}` as ConnectionChannelKeyDefinition)
	}, [params.roomId])

	// watch for updates to 'connectionChannelName'
	useEffect(() => {
		// if we're not connected to a valid channel, bail
		if (connectionChannelName !== undefined) {
			console.log(`connection channel changed to '${connectionChannelName}'!`)
			// determine if we're in a valid 'connection' channel / room based on whether
			// or not the 'connectionChannelName' is one of the valid room channels
			const isRoomChannelValid = ConnectionChannelKeys.indexOf(connectionChannelName) !== -1
			// if we're in an invalid channel, log an error
			if (!isRoomChannelValid) {
				console.error(`Connection channel '${connectionChannelName}' is invalid!`)
			}
			// if we're in a valid channel, connect to the 'connection' and 'occupancy' Pusher clients
			else {
				setPusherConnectionClient(createPusherConnectionClient())
				setPusherOccupancyClient(createPusherOccupancyClient(connectionChannelName, 'PILOT'))
			}
		}
	}, [connectionChannelName])

	// watch for updates to the 'connection' client
	useEffect(() => {
		// if we're not connected to the Pusher 'connection' channel yet, go ahead and connect
		if (pusherConnectionClient !== undefined && connectionChannelName !== undefined) {
			console.log("attempting to subscribe to the pusher 'connection' channel...")
			setPusherConnectionChannel(pusherConnectionClient.subscribe(connectionChannelName) as PrivateChannel)
		}

		return () => {
			if (pusherConnectionClient !== undefined && connectionChannelName !== undefined) {
				pusherConnectionClient.unsubscribe(connectionChannelName)
			}
		}
	}, [pusherConnectionClient])

	// watch for updates to the 'occupancy' client
	useEffect(() => {
		// if we're not connected to the Pusher 'occupancy' channel yet, go ahead and connect
		if (pusherOccupancyClient !== undefined) {
			console.log("attempting to subscribe to the pusher 'occupancy' channel...")
			setPusherOccupancyChannel(pusherOccupancyClient.subscribe(OccupancyHomeChannelKey) as PresenceChannel)
		}

		return () => {
			if (pusherOccupancyClient !== undefined) {
				pusherOccupancyClient.unsubscribe(OccupancyHomeChannelKey)
			}
		}
	}, [pusherOccupancyClient])

	// watch for updates to the 'connection' channel
	useEffect(() => {
		// if we're attempting to connect to the 'connection' / room channel
		if (pusherConnectionChannel !== undefined) {
			// if the connection succeeds
			pusherConnectionChannel.bind('pusher:subscription_succeeded', () => {
				console.log("successfully connected to pusher 'connection' channel!")
			})

			// if this connection fails
			pusherConnectionChannel.bind('pusher:subscription_error', () => {
				console.error(`Failed to connect to the 'connection' channel!`)
				setHasConnectionErrorOccurred(true)
				// if we were connected to the 'occupancy' channel
				if (pusherOccupancyClient !== undefined) {
					// also disconnect from the 'occupancy' channel to prevent desychronization between 'connection' and 'occupancy'
					pusherOccupancyClient.unsubscribe(OccupancyHomeChannelKey)
				}
			})
		}
	}, [pusherConnectionChannel])

	// manage updates to the 'occupancy' channel
	useEffect(() => {
		// if we're attempting to connect to the 'occupancy' channel
		if (pusherOccupancyChannel !== undefined) {
			// if this connection succeeds
			pusherOccupancyChannel.bind('pusher:subscription_succeeded', () => {
				console.log("successfully connected to pusher 'occupancy' channel!")
			})

			// if this connection fails
			pusherOccupancyChannel.bind('pusher:subscription_error', () => {
				console.error(`Failed to connect to the 'connection' channel!`)
				if (pusherConnectionClient !== undefined && connectionChannelName !== undefined) {
					// also disconnect from the 'connection' channel to prevent desychronization between 'occupancy' and 'connection'
					pusherConnectionClient.unsubscribe(connectionChannelName)
				}
			})
		}
	}, [pusherOccupancyChannel])

	// if the roomId is invalid, show the equivalent of a 404 page
	if (params.roomId === undefined) {
		return <span>Invalid Room</span>
	}

	// if we failed to connect to the 'connection' channel
	if (hasConnectionErrorOccurred) {
		return <h1>⛔ Error connecting to this room. Please reload and try again. </h1>
	}

	// if one or both channel types aren't yet connected
	if (pusherConnectionChannel === undefined || pusherOccupancyChannel === undefined) {
		return <h1>Connecting to the room... </h1>
	}

	return (
		<div className="relative min-h-screen bg-gradient-to-bl from-emvr-green-200 via-emvr-green-100 to-emvr-green-50 bg-cover bg-no-repeat pt-10">
			<BackgroundImage />
			<div className="relative mx-auto flex w-full max-w-6xl flex-col gap-4 px-8">
				<div className="flex w-full items-center gap-4">
					<div className="grow">
						<Image
							src={'/images/emvr-logo.png'}
							alt="emVR&trade; logo"
							width={125}
							height={37}
						/>
					</div>
					<div className="shrink">
						<Button
							intent="secondary"
							size="none"
							className="flex h-[30px] w-[101px] items-center justify-center text-[9px] shadow-[4px_4px_15px_0_#A7CABB,-3px_-3px_10px_0_#E1E6E2]"
							element="a"
							href="/rooms"
						>
							End Session
						</Button>
					</div>
					{/* menu button is hidden until work can be completed to make this component funcitonal */}
					<button className="hidden">
						<MenuButton />
					</button>
				</div>

				<div className="text-center font-poppins text-[15px] font-semibold tracking-[1.5px] text-emvr-gray-400">
					<span>Choose stimulus options,</span>
					<br />
					<span>then press &lsquo;Play&rsquo;</span>
				</div>

				<div className="grid w-full gap-y-14 pb-6 lg:mt-24 lg:grid-cols-3 lg:gap-x-28 lg:gap-y-10">
					<AudioControlPanel
						roomId={params.roomId}
						isPaused={isPaused}
						isDisabled={isAudioDisabled}
						setIsDisabled={setIsAudioDisabled}
						isInitialRender={isInitialRender}
						pusherConnectionChannel={pusherConnectionChannel}
					/>

					<VisualControlPanel
						roomId={params.roomId}
						isPaused={isPaused}
						isDisabled={isVisualDisabled}
						setIsDisabled={setIsVisualDisabled}
						isInitialRender={isInitialRender}
						pusherConnectionChannel={pusherConnectionChannel}
					/>

					<HapticControlPanel
						roomId={params.roomId}
						isPaused={isPaused}
						isDisabled={isHapticDisabled}
						setIsDisabled={setIsHapticDisabled}
						isInitialRender={isInitialRender}
						pusherConnectionChannel={pusherConnectionChannel}
					/>

					<SpeedControlPanel
						roomId={params.roomId}
						isPaused={isPaused}
						setIsPaused={setIsPaused}
						isInitialRender={isInitialRender}
						pusherConnectionChannel={pusherConnectionChannel}
						isEveryStimuliDisabled={isEveryStimuliDisabled}
					/>
				</div>
			</div>
		</div>
	)
}
