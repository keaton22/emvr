import { RadioGroupDefinition } from '@definitions/controls/radioGroup'

export default function RadioGroup(props: RadioGroupDefinition) {
	const optionsElements = props.options.map((option, index) => {
		const isCurrentOptionSelected = option === props.value
		return (
			<label
				key={`${props.name}:label${index}`}
				className={`shadow-radio-inactive-extrude flex h-6 w-6 cursor-pointer items-center justify-center rounded-[50%] border-none bg-gradient-to-br from-gray-50 via-gray-200 to-gray-400`}
			>
				<input
					key={`${props.name}:${option}`}
					name={props.name}
					type="radio"
					value={option}
					checked={isCurrentOptionSelected}
					onChange={props.onChange}
					className="peer hidden h-3.5 w-3.5"
				/>
				<span
					className={`h-full w-full rounded-[50%] opacity-0 ${
						props.isEnabled
							? 'bg-primary-green-active shadow-radio-active'
							: 'shadow-radio-inactive bg-gray-400'
					} transition-all duration-200 peer-checked:opacity-100`}
				></span>
			</label>
		)
	})

	return (
		<>
			<div className="flex w-48 flex-row justify-center gap-8">{optionsElements}</div>
		</>
	)
}
