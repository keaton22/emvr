import { SmoothSliderDefinition } from '@definitions/controls/smoothSlider'
import { useEffect, useRef } from 'react'

export default function SmoothSlider(props: SmoothSliderDefinition) {
	const progressRef = useRef<HTMLDivElement>(null!)
	const defaultMax = 1
	const defaultStep = 0.01

	// update the position of the progress bar
	useEffect(() => {
		const progressPercent = (props.value * 100) / defaultMax
		progressRef.current.style.width = `${progressPercent}%`
	}, [props.value])

	return (
		<div className="relative flex h-2 w-48">
			{/* progress bar */}
			<div className="relative h-4 w-full">
				{/* empty progress bar container */}
				<div className="shadow-progress-base absolute h-4 w-full rounded-full bg-gray-300"></div>
				{/* main progress bar */}
				<div
					ref={progressRef}
					className={`absolute h-4 rounded-full transition-colors duration-200 ${
						props.isEnabled
							? 'bg-primary-green-active shadow-progress-active'
							: 'shadow-progress-inactive bg-gray-400'
					}`}
				></div>
			</div>

			{/* range input */}
			<input
				name={props.name}
				type="range"
				value={props.value}
				min={0}
				max={defaultMax}
				step={defaultStep}
				onChange={props.onChange}
				className="absolute -top-2 w-full appearance-none bg-transparent"
			/>
		</div>
	)
}
