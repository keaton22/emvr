import { useRef } from 'react'
// import AudioControlPanel from './AudioControlPanel'
// import HapticControlPanel from './HapticControlPanel'
import VisualControlPanel from './VisualControlPanel'
import HapticControlPanel from './HapticControlPanel'
import AudioControlPanel from './AudioControlPanel'

import { useParams } from 'next/navigation'


export default function Home() {
	let isInitialRender = useRef(true)
    // ! FIX THIS
    // const { roomId } = useParams()

    const roomId = '1'
    console.log(roomId)


	return (
		<div className="flex flex-col items-center gap-4">
			<h2 className="text-center">Pilot Controls</h2>
                <VisualControlPanel roomId={roomId} isInitialRender={isInitialRender} />
                <AudioControlPanel roomId={roomId} isInitialRender={isInitialRender} />
                <HapticControlPanel roomId={roomId} isInitialRender={isInitialRender} />
			{/* <SpeedSlider
				isInitialRender={isInitialRender}
				webSocket={props.webSocket}
			/>  */}
		</div>
	)
}