'use client'
import { useRef } from 'react'
import { AriaTextFieldProps } from 'react-aria'
import { useTextField } from 'react-aria'

export function Input(props: AriaTextFieldProps) {
	const { label } = props
	const ref = useRef(null)
	const { labelProps, inputProps, descriptionProps, errorMessageProps } = useTextField(props, ref)
	return (
		<div className="my-4">
			<label {...labelProps}></label>
			<input
				{...inputProps}
				ref={ref}
				placeholder={props.placeholder}
				className="shadow-emvr-inner-shadow placeholder:font-poppins h-12 w-full rounded-full bg-white px-4 placeholder:font-light"
			/>
		</div>
	)
}
