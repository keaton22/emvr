import VisualControlPanel from './components/VisualControlPanel'
import HapticControlPanel from './components/HapticControlPanel'
import AudioControlPanel from './components/AudioControlPanel'
import SpeedSlider from './components/SpeedSlider'
import { useParams } from 'next/navigation'

export default function PilotHome() {
	const { roomId } = useParams()

	return (
		<div className="flex flex-col items-center gap-4">
			<h2 className="text-center">Pilot Controls</h2>
			<VisualControlPanel
				roomId={roomId}
			/>
			<AudioControlPanel
				roomId={roomId}
			/>
			<HapticControlPanel
				roomId={roomId}
			/>
			<SpeedSlider
				roomId={roomId}
			/>
		</div>
	)
}
