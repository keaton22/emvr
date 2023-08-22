'use client'
import { useSliderState } from 'react-stately'
import { mergeProps, useFocusRing, useNumberFormatter, useSlider, useSliderThumb, VisuallyHidden } from 'react-aria'
import { useRef } from 'react'
import {
	defaultPrivateSteppedSliderDefinition,
	PrivateSteppedSliderDefinition,
	PublicSteppedSliderDefinition,
} from '~/definitions/controls/steppedSlider'
import { clsx } from 'clsx'
import PlusIcon from './PlusIcon'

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

	const groupStyles = clsx(
		`slider relative mb-1.5 flex h-8 w-full items-center justify-center rounded-full bg-emvr-gray-50 p-5 shadow-emvr-inner-shadow ${state.orientation}`
	)
	const trackStyles = clsx('track absolute h-1 w-full rounded-full bg-emvr-gray-400', [
		state.isDisabled ? 'disabled' : '',
	])
	const progressStyles = clsx('h-full rounded-full', [state.isDisabled ? 'bg-emvr-gray-400' : 'bg-emvr-green-400'])

	const thumbStyles = clsx(
		'thumb absolute h-8 w-8 rounded-full bg-gradient-to-br shadow-md after:relative after:left-2/4 after:top-2/4 after:block after:h-1.5 after:w-1.5 after:-translate-x-2/4 after:-translate-y-2/4 after:rounded-full hover:shadow-lg focus:shadow-lg',
		[isFocusVisible ? 'focus' : ''],
		[isDragging ? 'dragging' : ''],
		[
			state.isDisabled
				? 'from-[#6B6B6B] to-[#898989] after:bg-[#B7B7B7]'
				: 'cursor-pointer from-[#61A594] to-[#61A594] shadow-[inset_5px_5px_10px_0_rgba(0,0,0,0.25),-1px_1px_2px_0_rgba(0,0,0,0.25)]',
		]
	)

	return (
		<>
			{/* start Group */}
			<div
				{...groupProps}
				className={groupStyles}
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
					className={trackStyles}
				>
					{/* start Progress Bar */}
					<div
						className={progressStyles}
						/**
						 * Putting this in a ternary expression fixes the error, but is having this set to auto a problem?
						 * Error: Invalid type "Left<string | number> | undefined" of template literal expression.
						 */
						style={{ width: thumbProps.style?.left ? `${thumbProps.style.left}` : '0' }}
					></div>
					{/* end Progress Bar */}

					{/* start Thumb */}
					<div className="absolute top-1/2 h-full w-full">
						<div
							{...thumbProps}
							className={thumbStyles}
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

				{/* start Tick Marks */}
				<datalist
					id={tickMarksId}
					className="absolute top-[47px] flex h-2 w-full flex-row flex-nowrap items-center justify-between px-5"
				>
					{/* start Tick Mark */}
					{/* function: this handles showing the minus, plus, and tick marks in the stepped slider  */}
					{publicProps.hasMinMax
						? privateProps.options.map((option, index, arr) => {
								// if index is 0, show a minus icon
								if (index === 0) {
									return (
										<>
											<option
												key={`${privateProps['aria-label']}-tick${index}`}
												value={index}
												className="sr-only block h-full min-h-full w-[.125rem] rounded-full bg-white px-0 shadow-[inset_0.5px_0.5px_0.5px_0_rgba(0,0,0,0.2)]"
											></option>
											<div className="h-[3px] w-3 rounded-full bg-white shadow-[inset_0.5px_0.5px_0.5px_0_rgba(0,0,0,0.20)]"></div>
										</>
									)
									// if index is the last in the array, show a plus icon
								} else if (arr.length - 1 === index) {
									return (
										<>
											<option
												key={`${privateProps['aria-label']}-tick${index}`}
												value={index}
												className="sr-only block h-full min-h-full w-[.125rem] rounded-full bg-white px-0 shadow-[inset_0.5px_0.5px_0.5px_0_rgba(0,0,0,0.2)]"
											></option>
											<PlusIcon />
										</>
									)
									// otherwise, show a tick mark
								} else {
									return (
										<option
											key={`${privateProps['aria-label']}-tick${index}`}
											value={index}
											className="block h-full min-h-full w-[.125rem] rounded-full bg-white px-0 shadow-[inset_0.5px_0.5px_0.5px_0_rgba(0,0,0,0.2)]"
										/>
									)
								}
						  })
						: privateProps.options.map((option, index) => (
								<option
									key={`${privateProps['aria-label']}-tick${index}`}
									value={index}
									className="block h-full min-h-full w-[.125rem] rounded-full bg-white px-0 shadow-[inset_0.5px_0.5px_0.5px_0_rgba(0,0,0,0.2)]"
								/>
						  ))}
				</datalist>
				{/* end Tick Marks */}
			</div>
			{/* end Group */}
		</>
	)
}
