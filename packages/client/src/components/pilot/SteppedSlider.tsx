import { SteppedSliderDefinition } from '@definitions/controls/steppedSlider'
import { ChangeEvent, useEffect, useRef, useState } from 'react'

export default function SteppedSlider(props: SteppedSliderDefinition) {
	const id = crypto.randomUUID()
	const optionMaxIndex = props.options.length - 1
	const [optionIndex, setOptionIndex] = useState<number>(0)
	const progressRef = useRef<HTMLDivElement>(null!)

	// anytime the slider option changes, update the optionIndex to use that option's index
	useEffect(() => {
		const newOptionIndex = props.options.indexOf(props.value)
		setOptionIndex(newOptionIndex)
	}, [props.value])

	// update the position of the progress bar
	useEffect(() => {
		const progressPercent = (optionIndex * 100) / optionMaxIndex
		progressRef.current.style.width = `${progressPercent}%`
	}, [optionIndex])

	// anytime the slider value changes, convert that value from a number to a string, then pass the value forward to 'props.onChange'
	function handleOptionChange(event: ChangeEvent<HTMLInputElement>) {
		// if there's a valid 'onChange' method, then proceed as usual
		if (props.onChange !== undefined) {
			// get the corresponding slider 'option' (string) for the (numeric) value of the slider's current position
			const newOptionIndex = parseInt(event.target.value)
			const newOption = props.options[newOptionIndex] as string
			// create a new 'ChangeEvent' (replacing the numeric version of the 'option' with a string version)
			const newEvent: ChangeEvent<HTMLInputElement> = {
				...event,
				target: {
					...event.target,
					value: newOption,
				},
			}
			// pass the newEvent forward to the 'props.onChange' method
			props.onChange(newEvent)
		}
		// if there's not a valid 'onChange' method, then we can't do anything
		else {
			console.error("The 'onChange' method for the 'SteppedSlider' component must not be undefined")
		}
	}

	return (
		<div className="relative flex h-2 w-48">
			{/* tick marks */}
			<datalist
				id={id}
				className="absolute left-4 right-4 mt-7 flex h-2 w-40 flex-row flex-nowrap justify-between"
			>
				{props.options.map((option, index) => (
					<option
						key={`${props.name}:tick${index}`}
						value={index}
						className="block h-full min-h-full w-[.125rem] rounded-full bg-gray-300 p-0"
					/>
				))}
			</datalist>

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
				list={id}
				name={props.name}
				type="range"
				value={optionIndex}
				min={0}
				max={props.options.length - 1}
				step={1}
				onChange={handleOptionChange}
				className="absolute -top-2 w-full appearance-none bg-transparent"
			/>
		</div>
	)
}
