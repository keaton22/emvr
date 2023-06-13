import * as THREE from 'three'
// import toneAsset from '/assets/sounds/tone/tone.mp3'
import { useInterval } from 'usehooks-ts'
import { calculateDuration } from '~/utils'
import { useState, useEffect } from 'react'
import { AudioKeyDefinition, defaultAudioDefinition } from '~/definitions/stimuli/audio'
import { AudioKey } from '~/definitions/stimuli/audio'
import { MessageDefinition } from '~/definitions/webSocketsApi/message'
import { AudioDefinition } from '~/definitions/stimuli/audio'
import { defaultSpeedDefinition } from '~/definitions/stimuli/speed'
import { pusherClient } from '~/lib/pusher'

interface Props {
	isImmersionStarted: boolean
	speed: number
	roomId: string
}

const toneAsset = '/assets/sounds/tone/tone.mp3'

export default function VirtualHeadphones(props: Props) {
	const audioListener = new THREE.AudioListener()
	const audioGainNode = new THREE.Audio(audioListener)
	const audioLoader = new THREE.AudioLoader()
	const leftChannelOnly = new StereoPannerNode(audioGainNode.context, { pan: -1 })
	const rightChannelOnly = new StereoPannerNode(audioGainNode.context, { pan: 1 })
	const maxDuration = 3000
	const defaultOscillationDuration = calculateDuration(defaultSpeedDefinition.speed, maxDuration)

	const [isLeftOscillation, setIsLeftOscillation] = useState<boolean>(true)
	const [osciallationDuration, setOsciallationDuration] = useState<number>(defaultOscillationDuration)
	const [audioOptions, setAudioOptions] = useState<AudioDefinition>(defaultAudioDefinition)

	// listen for new 'audio' Pusher messages
	useEffect(() => {
		const passengerChannel = pusherClient.subscribe(props.roomId)

		// update the state of the haptic options with the new data
		passengerChannel.bind(AudioKey, function (message: MessageDefinition<AudioKeyDefinition>) {
            console.log(`${message.payload.stimuliKey} message received`)
            setAudioOptions(message.payload.data)
		})

		// unsubscribe from the channel to prevent duplicate connections
		return () => {
			pusherClient.unsubscribe(props.roomId)
			pusherClient.unbind(AudioKey)
		}
	}, [])

	// listen for changes to the 'speed'
	useEffect(() => {
		if (props.speed !== null) {
			setOsciallationDuration(calculateDuration(props.speed, maxDuration))
		}
		console.log('speed @ child', props.speed)
	}, [props.speed])

	// play the audio file once, and only play it in either the left channel or the right channel
	function playAudio(isLeftOscillation: boolean, audioAsset: string, audioGainNode: THREE.Audio<GainNode>) {
		audioLoader.load(audioAsset, (buffer) => {
			audioGainNode.setBuffer(buffer)
			audioGainNode.setLoop(false)
			audioGainNode.setVolume(audioOptions.volume)
			audioGainNode.setFilter(isLeftOscillation ? leftChannelOnly : rightChannelOnly)
			audioGainNode.play()
		})
	}

	// oscillate between left and right channel audio
	useInterval(
		() => {
			playAudio(isLeftOscillation, toneAsset, audioGainNode)
			setIsLeftOscillation(!isLeftOscillation)
		},
		// only activate the oscillation when the user has entered VR and the audio stimuli is enabled
		props.isImmersionStarted && !audioOptions.isDisabled ? osciallationDuration : null
	)

	return <>{/* Virtual Headphones */}</>
}
