import { useRef } from 'react'
import { ToggleDefintion } from '@definitions/controls/toggle'
import { useToggleState, ToggleProps } from 'react-stately'
import { AriaFocusRingProps, AriaSwitchProps, useFocusRing, useSwitch, VisuallyHidden } from 'react-aria'

export default function Toggle(props: ToggleDefintion) {
	const id = crypto.randomUUID()

	const { value, ...rest } = props

	const switchProps: AriaSwitchProps = {
		...rest,
		onChange: props.onChange,
	}

	let state = useToggleState(rest as ToggleProps)
	let ref = useRef(null)
	let { inputProps } = useSwitch(switchProps, state, ref)
	let { isFocusVisible, focusProps } = useFocusRing(rest as AriaFocusRingProps)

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

				{/* component */}
				<div className="relative h-20 w-10">
					{/* track */}
					<div
						className={`h-full w-full rounded-full ${
							state.isSelected
								? 'bg-primary-green-active shadow-toggle-active'
								: 'shadow-toggle-inactive bg-gray-300 '
						} `}
					></div>

					{/* thumb */}
					<div
						className={`absolute left-1 ${
							state.isSelected ? 'top-1' : 'top-11'
						} h-2/5 w-4/5 rounded-full bg-gradient-to-br from-gray-50 via-gray-100 to-gray-400 shadow-md transition-all duration-200`}
					></div>
					{isFocusVisible && (
						<div className="absolute top-0 h-full w-full rounded-full ring ring-yellow-600 ring-offset-2"></div>
					)}
				</div>
			</label>
		</>
	)
}
