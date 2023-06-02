import { useRef } from 'react'
// import AudioControlPanel from './AudioControlPanel'
// import HapticControlPanel from './HapticControlPanel'
import VisualControlPanel from './visual'


export default function Home() {
	let isInitialRender = useRef(true)

	return (
		<div className="flex flex-col items-center gap-4">
			<h2 className="text-center">Pilot Controls</h2>
                <VisualControlPanel />
			{/* <VisualControlPanel
				isInitialRender={isInitialRender}
				webSocket={props.webSocket}
			/>
			<AudioControlPanel
				isInitialRender={isInitialRender}
				webSocket={props.webSocket}
			/>
			<HapticControlPanel
				isInitialRender={isInitialRender}
				webSocket={props.webSocket}
			/>
			<SpeedSlider
				isInitialRender={isInitialRender}
				webSocket={props.webSocket}
			/> */}
		</div>
	)
}