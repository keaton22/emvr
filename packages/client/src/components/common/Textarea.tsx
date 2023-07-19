import { useRef } from 'react'
import { AriaTextFieldProps } from 'react-aria'
import { useTextField } from 'react-aria'

export function Textarea(props: AriaTextFieldProps) {
	let { label } = props
	let ref = useRef(null)
	let { labelProps, inputProps, descriptionProps, errorMessageProps } = useTextField(
		{ ...props, inputElementType: 'textarea' },
		ref
	)
	return (
		<div className="my-4">
			<label {...labelProps}></label>
			<textarea
				{...inputProps}
				ref={ref}
				placeholder={props.placeholder}
				className="shadow-emvr-inner-shadow placeholder:font-poppins h-40 w-full rounded-[25px] bg-white p-4 placeholder:font-light"
			/>
		</div>
	)
}
