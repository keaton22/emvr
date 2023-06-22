import { useState, useRef, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Stars } from '@react-three/drei'
import { VRButton, XR } from '@react-three/xr'
import VirtualHeadphones from './VirtualHeadphones'
import VisualControllers from './Sphere'
import MotionControllers from './MotionControllers'
import { defaultSpeedDefinition, SpeedDefinition, SpeedKey, SpeedKeyDefinition } from '~/definitions/stimuli/speed'
import { useBackButton, updateConnection } from '~/utils'
import { useParams } from 'next/navigation'
import { MessageDefinition } from '~/definitions/pusherApi/message'
// import { pusherClient } from '~/lib/pusher'
import { PresenceChannel } from 'pusher-js'
import { Members } from 'pusher-js'
import PusherClient from 'pusher-js'

export default function PassengerHome() {
	let isInitialRender = useRef(true)
	const { roomId } = useParams()

	const [isImmersionStarted, setIsImmersionStarted] = useState(false)
	const [speedOptions, setSpeedOptions] = useState<SpeedDefinition>(defaultSpeedDefinition)
	const [isConnected, setIsConnected] = useState<boolean>(false)

	const pusherClient = new PusherClient(process.env.NEXT_PUBLIC_KEY!, {
		cluster: process.env.NEXT_PUBLIC_CLUSTER!,
		forceTLS: true,
		enabledTransports: ['ws'],
		authEndpoint: `api/pusher/auth`,
		auth: { params: { user_type: 'PASSENGER' } },
	})

	// when the page loads, send a pusher message to the 'connection' endpoint (with instructions to 'connect' to to the 'roomId')
	useEffect(() => {
		// if the roomId is not valid
		if (roomId === undefined) {
			console.warn("The 'roomId' in the URL query parameters is missing or is not a valid string")
		}
		// if the roomId is valid
		else {
			// ! update type definitions
			updateConnection(roomId, 'PASSENGER', 'SERVER', 'CONNECT', (callback) => {
				console.log('callback in passenger!', callback)
				if (callback.status === 200) {
					setIsConnected(true)

					const channel = pusherClient.subscribe('presence-' + roomId) as PresenceChannel

					channel.bind('pusher:subscription_succeeded', (members: Members) => {
						console.log('member count after subscription_succeeded', members.count)

						// total subscribed
						// ! update type def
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

					channel.members.each(function (member: any) {
						const userId = member.id
						console.log('userId for each member', userId)
					})

					// listen for updates to 'speed' stimuli
					channel.bind(SpeedKey, function (message: MessageDefinition<SpeedKeyDefinition>) {
						setSpeedOptions(message.payload.data)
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
			updateConnection(roomId, 'PASSENGER', 'SERVER', 'DISCONNECT', (callback) => {
				console.log('callback in passenger!', callback)
				if (callback.status === 200) {
					pusherClient.unsubscribe('presence-' + roomId)
					setIsConnected(false)
				} else {
					console.error('Pusher client disconnection failed status: ' + callback.status)
				}
			})
		}
	})

	pusherClient.allChannels().forEach((channel) => console.log('ALL SUBSCRIBED CHANNELS IN PASSENGER', channel.name))

	// if the roomId is invalid, show the equivalent of a 404 page
	if (roomId === undefined) {
		return <span>Invalid Room</span>
	} else if (!isConnected) {
		return <h1>Your connection has not been approved! 🛑 </h1>
	}

	return (
		<>
			<VRButton onClick={() => setIsImmersionStarted(true)} />
			<Canvas>
				<XR foveation={0}>
					{isImmersionStarted ? (
						<VirtualHeadphones
							isImmersionStarted={isImmersionStarted}
							speed={speedOptions.speed}
							roomId={roomId}
						/>
					) : null}
					<VisualControllers
						position={null}
						speed={speedOptions.speed}
						isInitialRender={isInitialRender}
						roomId={roomId}
					/>
					<MotionControllers
						speed={speedOptions.speed}
						roomId={roomId}
					/>
					<Environment
						background={true}
						files={['left.png', 'right.png', 'top.png', 'bottom.png', 'back.png', 'front.png']}
						path="/environments/space/"
					/>
					{/* <Button /> */}
					{/* mip mapping issue with stars? */}
					<Stars
						radius={0}
						count={2000}
						factor={0}
						speed={0}
						fade={false}
					/>
					<pointLight position={[15, 15, 15]} />
					<ambientLight />
				</XR>
			</Canvas>
		</>
	)
}
