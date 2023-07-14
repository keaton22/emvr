'use client'
import { useSliderState } from 'react-stately'
import { mergeProps, useFocusRing, useNumberFormatter, useSlider, useSliderThumb, VisuallyHidden } from 'react-aria'
import { useRef } from 'react'
import {
	defaultPrivateSteppedSliderDefinition,
	PrivateSteppedSliderDefinition,
	PublicSteppedSliderDefinition,
} from '~/definitions/controls/steppedSlider'

export default function SteppedSlider(publicProps: PublicSteppedSliderDefinition) {
	const optionMaxIndex = publicProps.options.length - 1
	// create privateProps from the publicProps
	const privateProps: PrivateSteppedSliderDefinition = {
		...publicProps,
		minValue: defaultPrivateSteppedSliderDefinition.minValue,
		maxValue: optionMaxIndex,
		step: defaultPrivateSteppedSliderDefinition.step,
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
					className={`track absolute h-4 w-full rounded-full bg-gray-300 shadow-progress-base ${
						state.isDisabled ? 'disabled' : ''
					}`}
				>
					{/* start Progress Bar */}
					<div
						className={`h-full rounded-full ${
							state.isDisabled
								? 'bg-gray-400 shadow-progress-inactive'
								: 'bg-primary-green-active shadow-progress-active'
						}`}
						/**
						 * Putting this in a ternary expression fixes the error, but is having this set to auto a problem?
						 * Error: Invalid type "Left<string | number> | undefined" of template literal expression.
						 */
						style={{ width: thumbProps.style?.left ? `${thumbProps.style.left}` : 'auto' }}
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
