import { AriaButtonProps, useButton } from 'react-aria'
import { useRef } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

export type ButtonVariantProps = VariantProps<typeof cvaButton>

const cvaButton = cva('button font-poppins rounded-full uppercase', {
	variants: {
		intent: {
			primary: [
				'bg-emvr-green-400',
				'hover:bg-emvr-green-500',
				'shadow-emvr',
				'px-8',
				'py-4',
				'text-base',
				'font-semibold',
				'tracking-widest',
				'text-white',
			],
		},
		size: {
			large: 'w-56',
			fullWidth: 'w-full',
		},
	},
})

type intentProps = Required<Pick<ButtonVariantProps, 'intent'>>
type sizeProps = Required<Pick<ButtonVariantProps, 'size'>>

interface ButtonProps extends AriaButtonProps, intentProps, sizeProps {}

export const Button: React.FC<ButtonProps> = ({ intent, size, ...props }: ButtonProps) => {
	let ref = useRef(null)
	let { buttonProps } = useButton(props, ref)
	let { children } = props

	return (
		<button
			{...buttonProps}
			ref={ref}
			className={cvaButton({ intent, size })}
		>
			{children}
		</button>
	)
}
