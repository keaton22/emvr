import * as THREE from 'three'
import { useState, useEffect } from 'react'
import { AudioKeyDefinition, defaultAudioDefinition } from '~/definitions/stimuli/audio'
import { AudioKey } from '~/definitions/stimuli/audio'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { AudioDefinition } from '~/definitions/stimuli/audio'
import { pusherClient } from '~/lib/pusher'
interface Props {
	roomId: string
	isImmersionStarted: boolean
	isLeftOscillation: boolean
    isPaused: boolean
}

const toneAsset = '/assets/sounds/tone/tone.mp3'

export default function VirtualHeadphones(props: Props) {
	const audioListener = new THREE.AudioListener()
	const audioGainNode = new THREE.Audio(audioListener)
	const audioLoader = new THREE.AudioLoader()
	const leftChannelOnly = new StereoPannerNode(audioGainNode.context, { pan: -1 })
	const rightChannelOnly = new StereoPannerNode(audioGainNode.context, { pan: 1 })
	const [options, setOptions] = useState<AudioDefinition>(defaultAudioDefinition)

	// listen for new 'audio' Pusher messages
	useEffect(() => {
		const passengerChannel = pusherClient.subscribe(props.roomId)

		// update the state of the haptic options with the new data
		passengerChannel.bind(AudioKey, function (message: MessageDefinition<AudioKeyDefinition>) {
			console.log(`${message.payload.stimuliKey} message received`)
			setOptions(message.payload.data)
		})

		// unsubscribe from the channel to prevent duplicate connections
		return () => {
			pusherClient.unsubscribe(props.roomId)
			pusherClient.unbind(AudioKey)
		}
	}, [props.roomId])

	// listen for updates to 'isLeftOscillation' to know when
	// it's time to switch between left and right channel audio
	useEffect(() => {
		// only play the audio if this stimuli is not disabled or paused
		if (!options.isDisabled && !props.isPaused) {
			// play the audio (but invert it so it better sychronizes
			// with the "bounce" of the visual stimuli)
			playAudio(!props.isLeftOscillation, toneAsset, audioGainNode)
		}
	}, [props.isLeftOscillation, props.isPaused])

	// play the audio file once, and only play it in either the left channel or the right channel
	function playAudio(isLeftOscillation: boolean, audioAsset: string, audioGainNode: THREE.Audio<GainNode>) {
		audioLoader.load(audioAsset, (buffer) => {
			audioGainNode.setBuffer(buffer)
			audioGainNode.setLoop(false)
			audioGainNode.setVolume(options.volume)
			audioGainNode.setFilter(isLeftOscillation ? leftChannelOnly : rightChannelOnly)
			audioGainNode.play()
		})
	}

	return <>{/* Virtual Headphones */}</>
}
