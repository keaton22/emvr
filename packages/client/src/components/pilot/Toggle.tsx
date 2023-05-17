import { useRef } from 'react'
import { useToggleState } from 'react-stately'
import { useFocusRing, useSwitch, VisuallyHidden } from 'react-aria'
import { ToggleDefintion } from '@definitions/controls/toggle'

export default function Toggle(props: ToggleDefintion) {
	const { value, ...switchProps } = props
	const state = useToggleState(switchProps)
	const ref = useRef(null)
	const { inputProps } = useSwitch(switchProps, state, ref)
	const { isFocusVisible, focusProps } = useFocusRing(switchProps)

	return (
		<>
			<label className="flex h-28 w-20 flex-col items-center justify-between">
				{props.children}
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
					<div
						className={`h-full w-full rounded-full ${
							state.isSelected
                            ? props.isDisabled
                            // if the toggle is selected and paused then deactive the toggle
									?  'shadow-toggle-inactive bg-gray-300 '
                                    // if the toggle is selected and not paused then activate the toggle
									: 'bg-primary-green-active shadow-toggle-active'
                                // if the toggle is not selected and not paused then deactivate the toggle
								: 'shadow-toggle-inactive bg-gray-300 '
						} `}
					></div>
					{/* end Track */}

					{/* start Thumb */}
					<div
						className={`absolute left-1 ${
							state.isSelected ? 'top-1' : 'top-11'
						} h-2/5 w-4/5 rounded-full bg-gradient-to-br from-gray-50 via-gray-100 to-gray-400 shadow-md transition-all duration-200`}
					></div>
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
