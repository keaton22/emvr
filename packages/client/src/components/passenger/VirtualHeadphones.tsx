import { PositionalAudio } from '@react-three/drei'
import { useLoader, useThree } from '@react-three/fiber'
import { ReactEventHandler, Suspense, SyntheticEvent, useEffect, useMemo, useRef, useState } from 'react'
import { Socket } from 'socket.io-client'
import { Audio, AudioLoader, BoxGeometry, Vector3 } from 'three'
import * as THREE from 'three'
import tone from '../../../public/assets/sounds/tone/tone.mp3'

interface Props {
	webSocket: Socket | null
	isImmersionStarted: boolean
}

export default function VirtualHeadphones(props: Props) {
	// const audioContext = useRef(new AudioContext())
	// const [sound, setSound] = useState(tone)

	// useEffect(() => {
	// 	console.log(audioContext.current)
	// }, [])

	// ------------------

	// const soundFile = useLoader(AudioLoader, tone)

	// const audioListener = new THREE.AudioListener()
	// const audioSource = new THREE.Audio(audioListener)

	// const camera = useThree((state) => state.camera)
	// useEffect(() => {
	// 	camera.add(audioListener)
	// }, [])

	// --------------------

	// const audioListenerRef = useRef<THREE.AudioListener>(new THREE.AudioListener())
	// const audioRef = useRef<THREE.Audio>(new THREE.Audio(audioListenerRef.current))
	// const [audioLoaded, setAudioLoaded] = useState(false)

	// function handleLoad(event: SyntheticEvent<HTMLAudioElement>) {
	// 	// const audioBuffer: AudioBuffer = event.
	// 	// audioSourceRef.current?.setBuffer(audioBuffer)
	// 	// audioSourceRef.current?.setLoop(true)
	// 	// audioSourceRef.current?.setVolume(1)
	// 	// audioSourceRef.current?.play()
	// }

	// useEffect(() => {
	// 	if (audioLoaded && props.isImmersionStarted) {
	// 		console.log('audio loaded!')
	// 	}
	// }, [audioLoaded])

	//---------------

	const audioListener = new THREE.AudioListener()
	const audio = new THREE.Audio(audioListener)
	const audioLoader = new THREE.AudioLoader()
	audioLoader.load('./assets/sounds/tone/tone.mp3', (buffer) => {
		audio.setBuffer(buffer)
		audio.setLoop(true)
		audio.setVolume(0.5)
		audio.play()
	})

	return <>{/* Virtual Headphones */}</>
}
