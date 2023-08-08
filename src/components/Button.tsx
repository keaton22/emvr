'use client'
import { AriaButtonProps, useButton } from 'react-aria'
import { useRef } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

export type ButtonVariantProps = VariantProps<typeof cvaButton>

const tstbtn = (
	<button className="cursor-pointer bg-emvr-green-150 font-semibold text-[#555555] hover:bg-emvr-green-100"></button>
)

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
				'hover:bg-emvr-green-100',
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

interface ButtonProps extends AriaButtonProps, intentProps, sizeProps {
	className: string
}

function Button({ intent, size, ...props }: ButtonProps) {
	const ref = useRef(null)
	const { buttonProps } = useButton(props, ref)
	const { children } = props

	return (
		<button
			{...buttonProps}
			ref={ref}
			className={cvaButton({ intent, size, ...props })}
		>
			{children}
		</button>
	)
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
