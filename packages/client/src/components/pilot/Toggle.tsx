import { ToggleDefintion } from '@definitions/controls/toggle'

export default function Toggle(props: ToggleDefintion) {
	const id = crypto.randomUUID()

	return (
		<>
			<label
				htmlFor={id}
				className={`relative flex h-20 w-10 cursor-pointer rounded-full transition-colors duration-100 ${
					props.value ? 'bg-primary-green-active shadow-toggle-active' : 'shadow-toggle-inactive bg-gray-300'
				} `}
			>
				<input
					id={id}
					name={props.name}
					type="checkbox"
					checked={props.value}
					onChange={props.onChange}
					className="peer sr-only"
				/>
				<span className="absolute left-1 top-11 h-2/5 w-4/5 rounded-full bg-gradient-to-br from-gray-50 via-gray-100 to-gray-400 shadow-md transition-all duration-200 peer-checked:top-1"></span>
			</label>
		</>
	)
}
