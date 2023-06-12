import { useRef } from 'react'
import VisualControlPanel from './components/VisualControlPanel'
import HapticControlPanel from './components/HapticControlPanel'
import AudioControlPanel from './components/AudioControlPanel'
import SpeedSlider from './components/SpeedSlider'

// import { useParams } from 'next/navigation'

// export async function stimuliApiHandler(pusherMessage: any) {
//     await fetch('/api/pusher/stimuli', {
//         method: 'POST',
//         headers: {
//             'Content-Type': 'application/json',
//         },
//         body: JSON.stringify(pusherMessage),
//     })
//         .then((response) => response.json())
//         .then((data) => {
//             console.log('successful POST request for audio state change', data)
//         })
//         .catch((error) => {
//             console.error('Error in POST request', error)
//         })

// }


export default function PilotHome() {
	let isInitialRender = useRef(true)
	// ! FIX THIS
	// const { roomId } = useParams()

	const roomId = '1'
	console.log(roomId)

	return (
		<div className="flex flex-col items-center gap-4">
			<h2 className="text-center">Pilot Controls</h2>
			<VisualControlPanel
				roomId={roomId}
				isInitialRender={isInitialRender}
			/>
			<AudioControlPanel
				roomId={roomId}
				isInitialRender={isInitialRender}
			/>
			<HapticControlPanel
				roomId={roomId}
				isInitialRender={isInitialRender}
			/>
			<SpeedSlider
				roomId={roomId}
				isInitialRender={isInitialRender}
			/>
		</div>
	)
}
