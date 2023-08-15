'use client'
import { AriaButtonProps, useButton } from 'react-aria'
import { useRef } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import Link from 'next/link'

export type ButtonVariantProps = VariantProps<typeof cvaButton>

const cvaButton = cva('button font-poppins rounded-full uppercase', {
	variants: {
		intent: {
			primary: [
				'bg-emvr-green-400',
				'hover:bg-emvr-green-500',
				'shadow-emvr-box-shadow',
				'tracking-widest',
				'text-white',
			],
			secondary: [
				'cursor-pointer',
				'bg-emvr-green-150',
				'font-semibold',
				'text-emvr-gray-400',
				'hover:brightness-95',
			],
		},
		size: {
			large: 'w-56 px-8 py-4 text-base font-semibold',
			small: 'w-36 px-3 py-2 text-xs font-semibold',
			fullWidth: 'w-full px-4 py-3',
			none: '',
		},
	},
})

type intentProps = Required<Pick<ButtonVariantProps, 'intent'>>
type sizeProps = Required<Pick<ButtonVariantProps, 'size'>>

interface ButtonDefinition extends AriaButtonProps, intentProps, sizeProps {
	className: string
	element: 'button' | 'div' | 'a'
	href?: string
}

function Button({ intent, size, element, ...props }: ButtonDefinition) {
	const ref = useRef(null)
	const { buttonProps } = useButton({ ...props, elementType: element }, ref)
	const { children } = props

	switch (element) {
		case 'button':
			return (
				<button
					{...buttonProps}
					ref={ref}
					className={cvaButton({ intent, size, ...props })}
				>
					{children}
				</button>
			)
		case 'a':
			return (
				<a
					href={props.href}
					{...buttonProps}
					ref={ref}
					className={cvaButton({ intent, size, ...props })}
				>
					{children}
				</a>
			)
	}
}

// const Button: React.FC<ButtonProps> = ({ intent, size, ...props }: ButtonProps) => {
// 	let ref = useRef(null)
// 	let { buttonProps } = useButton(props, ref)
// 	let { children } = props

// 	return (
// 		<button
// 			{...buttonProps}
// 			ref={ref}
// 			className={cvaButton({ intent, size })}
// 		>
// 			{children}
// 		</button>
// 	)
// }

export default Button
