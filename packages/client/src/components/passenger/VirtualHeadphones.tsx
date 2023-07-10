import { Socket } from 'socket.io-client'
import * as THREE from 'three'
import toneAsset from '@assets/sounds/tone/tone.mp3'
import { useState, useEffect } from 'react'
import { AudioKeyDefinition, defaultAudioDefinition } from '@definitions/stimuli/audio'
import { AudioKey } from '@definitions/stimuli/audio'
import { MessageDefinition } from '@definitions/webSocketsApi/message'
import { AudioDefinition } from '@definitions/stimuli/audio'

interface Props {
	webSocket: Socket | null
	isImmersionStarted: boolean
	isLeftOscillation: boolean
}

export default function VirtualHeadphones(props: Props) {
	const audioListener = new THREE.AudioListener()
	const audioGainNode = new THREE.Audio(audioListener)
	const audioLoader = new THREE.AudioLoader()
	const leftChannelOnly = new StereoPannerNode(audioGainNode.context, { pan: -1 })
	const rightChannelOnly = new StereoPannerNode(audioGainNode.context, { pan: 1 })
	const [options, setOptions] = useState<AudioDefinition>(defaultAudioDefinition)

	// listen for incoming 'audio' websocket messages
	props.webSocket?.on(AudioKey, (message: MessageDefinition<AudioKeyDefinition>) => {
		// update the state of the audioOptions
		setOptions(message.payload.data)
	})

	// listen for updates to 'isLeftOscillation' to know when
	// it's time to switch between left and right channel audio
	useEffect(() => {
		// only play the audio if this stimuli is not disabled
		if (!options.isDisabled) {
			// play the audio (but invert it so it better sychronizes
			// with the "bounce" of the visual stimuli)
			playAudio(!props.isLeftOscillation, toneAsset, audioGainNode)
		}
	}, [props.isLeftOscillation])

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
