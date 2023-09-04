'use client'
import { useSliderState } from 'react-stately'
import { mergeProps, useFocusRing, useNumberFormatter, useSlider, useSliderThumb, VisuallyHidden } from 'react-aria'
import { useRef } from 'react'
import {
	defaultPrivateSmoothSliderDefinition,
	PrivateSmoothSliderDefinition,
	PublicSmoothSliderDefinition,
} from '~/definitions/controls/smoothSlider'
import { clsx } from 'clsx'
import PlusIcon from './PlusIcon'

export default function SmoothSlider(publicProps: PublicSmoothSliderDefinition) {
	// create "private props" to add additonal, pre-defined properties to the existing props
	const privateProps: PrivateSmoothSliderDefinition = {
		...publicProps,
		minValue: defaultPrivateSmoothSliderDefinition.minValue,
		maxValue: defaultPrivateSmoothSliderDefinition.maxValue,
		step: defaultPrivateSmoothSliderDefinition.step,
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
	const groupStyles = clsx(
		`slider relative mb-1.5 flex h-8 w-48 w-full items-center justify-center rounded-full bg-emvr-gray-50 p-5 shadow-emvr-inner-shadow ${state.orientation}`
	)
	const trackStyles = clsx('track absolute h-1 w-full rounded-full bg-emvr-gray-400 ', [
		state.isDisabled ? 'disabled ' : '',
	])
	const progressStyles = clsx('h-full rounded-full', [state.isDisabled ? 'bg-emvr-gray-400' : 'bg-emvr-green-400'])
	const thumbStyles = clsx(
		'humb absolute h-8 w-8 rounded-full bg-gradient-to-br shadow-md after:relative after:left-2/4 after:top-2/4 after:block after:h-1.5 after:w-1.5 after:-translate-x-2/4 after:-translate-y-2/4 after:rounded-full hover:shadow-lg focus:shadow-lg',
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

				{/* minus / plus icons start */}
				<div className="absolute top-[45px] flex w-full items-center justify-between px-5">
					<div className="h-[3px] w-3 rounded-full bg-white shadow-[inset_0.5px_0.5px_0.5px_0_rgba(0,0,0,0.20)]"></div>
					<PlusIcon />
				</div>
				{/* minus / plus icons end */}
			</div>
			{/* end Group */}
		</>
	)
}
