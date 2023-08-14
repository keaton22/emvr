'use client'
import { useRef } from 'react'
import { useToggleState } from 'react-stately'
import { useFocusRing, useSwitch, VisuallyHidden } from 'react-aria'
import { ToggleDefintion } from '~/definitions/controls/toggle'
import { clsx } from 'clsx'

export default function Toggle(props: ToggleDefintion) {
	const { value, ...switchProps } = props
	const state = useToggleState(switchProps)
	const ref = useRef(null)
	const { inputProps } = useSwitch(switchProps, state, ref)
	const { isFocusVisible, focusProps } = useFocusRing(switchProps)
	const thumbStyles = clsx(
		'absolute left-1 h-2/5 w-4/5 rounded-full bg-gradient-to-br transition-all duration-200 shadow-md',
		[
			state.isSelected
				? 'top-1 from-[#01664C] via-[#038263] to-[#038263]'
				: 'top-11 from-[#6B6B6B] via-[#898989] to-[#898989]',
		]
	)

	return (
		<>
			<label className="flex h-20 w-10 origin-center flex-col items-center justify-between font-poppins md:rotate-90">
				<VisuallyHidden>
					<input
						{...inputProps}
						{...focusProps}
						ref={ref}
					/>
				</VisuallyHidden>

				{/* start Group */}
				<div className="relative h-20 w-10 cursor-pointer">
					{/* start Track */}
					<div className={`h-full w-full rounded-full bg-emvr-gray-50 shadow-emvr-inner-shadow`}></div>
					{/* end Track */}

					{/* start Thumb */}
					<div className={thumbStyles}></div>
					{/* end Thumb */}

					{/* start Focus Ring */}
					{isFocusVisible && (
						<div className="absolute top-0 h-full w-full rounded-full ring ring-yellow-600 ring-offset-2"></div>
					)}
					{/* end Focus Ring */}
				</div>
				{/* end Group */}
			</label>
		</>
	)
}
