import { useSliderState } from 'react-stately'
import {
	AriaSliderProps,
	mergeProps,
	useFocusRing,
	useNumberFormatter,
	useSlider,
	useSliderThumb,
	VisuallyHidden,
} from 'react-aria'
import { useRef } from 'react'

// provide a utility function (for use anywhere where SteppedSlider is instantiated)
// to get the correct 'option' for a corresponding 'option index' (as represented by a given tick mark)
export function getOptionFromIndex(options: SteppedSliderValueDefinition[], index: OptionIndex) {
	return options[index] as SteppedSliderValueDefinition
}

export type OptionIndex = number
export type SteppedSliderValueDefinition = string

// create a union type for all the properties that should be omitted from the "public" SteppedSlider interface
type OmitTheseAriaSliderPropValues = 'minValue' | 'maxValue' | 'step'

// provide a "public" interface to use for anywhere the SteppedSlider component is instantiated
// this "public" interface omits certain properties to prevent devs from being able
// to set them externally (those properties should only be editable from within this component)
interface PublicProps<T> extends Omit<AriaSliderProps<T>, OmitTheseAriaSliderPropValues> {
	options: SteppedSliderValueDefinition[]
}

// provide a "private" interface for use internally in this component
// (and make the formerly-omitted properties available)
interface PrivateProps<T> extends PublicProps<T> {
	minValue: number
	maxValue: number
	step: number
}

export default function SteppedSlider(publicProps: PublicProps<OptionIndex>) {
	const optionMinIndex = 0
	const optionMaxIndex = publicProps.options.length - 1
	const step = 1
	// create privateProps from the publicProps
	const privateProps: PrivateProps<OptionIndex> = {
		...publicProps,
		minValue: optionMinIndex,
		maxValue: optionMaxIndex,
		step: step,
	}
	const trackRef = useRef(null)
	const numberFormatter = useNumberFormatter()
	const state = useSliderState({ ...privateProps, numberFormatter })
	const { groupProps, trackProps, labelProps, outputProps } = useSlider(privateProps, state, trackRef)
	const thumbIndex = 0
	const inputRef = useRef(null)
	const { thumbProps, inputProps, isDragging } = useSliderThumb(
		{
			index: thumbIndex,
			trackRef: trackRef,
			inputRef: inputRef,
		},
		state
	)
	const { focusProps, isFocusVisible } = useFocusRing()
	const tickMarksId = `${privateProps['aria-label']}-${thumbIndex}-tick-marks`

	return (
		<>
			{/* start Group */}
			<div
				{...groupProps}
				className={`slider relative flex h-4 w-48 justify-center rounded-full bg-slate-300 ${state.orientation}`}
			>
				{/* start Label / Output Container */}
				{privateProps.label && (
					<div className="label-container">
						<label {...labelProps}>{privateProps.label}</label>
						<output {...outputProps}>{state.getThumbValueLabel(0)}</output>
					</div>
				)}
				{/* end Label / Output Container */}

				{/* start Tick Marks */}
				<datalist
					id={tickMarksId}
					className="absolute left-0 right-0 mt-7 flex h-2 flex-row flex-nowrap justify-between"
				>
					{/* start Tick Mark */}
					{privateProps.options.map((option, index) => (
						<option
							key={`${privateProps['aria-label']}-tick${index}`}
							value={index}
							className="block h-full min-h-full w-[.125rem] rounded-full bg-gray-300 p-0"
						/>
					))}
					{/* end Tick Mark */}
				</datalist>
				{/* end Tick Marks */}

				{/* start Track */}
				<div
					{...trackProps}
					ref={trackRef}
					className={`track shadow-progress-base absolute h-4 w-full rounded-full bg-gray-300 ${
						state.isDisabled ? 'disabled' : ''
					}`}
				>
					{/* start Progress Bar */}
					<div
						className={`h-full rounded-full ${
							state.isDisabled
								? 'shadow-progress-inactive bg-gray-400'
								: 'bg-primary-green-active shadow-progress-active'
						}`}
						style={{ width: `${thumbProps.style?.left}` }}
					></div>
					{/* end Progress Bar */}

					{/* start Thumb */}
					<div className="absolute top-1/2 h-full w-full">
						<div
							{...thumbProps}
							className={`thumb h-9 w-9 rounded-full ${isFocusVisible ? 'focus' : ''} ${
								isDragging ? 'dragging' : ''
							} ${
								state.isDisabled ? '' : 'cursor-pointer'
							} bg-gradient-to-br from-gray-100 via-gray-200 to-gray-300 shadow-md hover:shadow-lg focus:shadow-lg`}
						>
							<VisuallyHidden>
								<input
									ref={inputRef}
									{...mergeProps(inputProps, focusProps)}
								/>
							</VisuallyHidden>
						</div>
					</div>
					{/* end Thumb */}
				</div>
				{/* end Track */}
			</div>
			{/* end Group */}
		</>
	)
}
