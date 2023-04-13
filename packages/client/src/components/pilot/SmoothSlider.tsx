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

// create a union type for all the properties that should be omitted from the "public" SmoothSlider interface
type OmitTheseAriaSliderPropValues = 'minValue' | 'maxValue' | 'step'

// provide a "public" interface to use for anywhere the SmoothSlider component is instantiated
// this "public" interface omits certain properties to prevent devs from being able
// to set them externally (those properties should only be editable from within this component)
interface PublicProps<T> extends Omit<AriaSliderProps<T>, OmitTheseAriaSliderPropValues> {}

// provide a "private" interface for use internally in this component
// (and make the formerly-omitted properties available)
interface PrivateProps<T> extends PublicProps<T> {
	minValue: number
	maxValue: number
	step: number
}

export default function SmoothSlider(publicProps: PublicProps<number>) {
	const minValue = 0
	const maxValue = 1
	const step = 0.01
	// create privateProps from the publicProps
	const privateProps: PrivateProps<number> = {
		...publicProps,
		minValue: minValue,
		maxValue: maxValue,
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

	return (
		<>
			{/* start Group */}
			<div
				{...groupProps}
				className={`slider flex h-4 w-64 justify-center rounded-full bg-slate-300 ${state.orientation}`}
			>
				{/* start Label / Output Container */}
				{privateProps.label && (
					<div className="label-container">
						<label {...labelProps}>{privateProps.label}</label>
						<output {...outputProps}>{state.getThumbValueLabel(0)}</output>
					</div>
				)}
				{/* end Label / Output Container */}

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
