'use client'
import { AriaButtonProps, useButton } from 'react-aria'
import { useRef } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

export type ButtonVariantProps = VariantProps<typeof cvaButton>

const btn = <button className="w-56 px-8 py-4 text-base font-semibold"></button>

const test = (
	<div className="bg-emvr-green-50 shadow-emvr-box-shadow text-emvr-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-600 focus:ring-offset-1"></div>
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
			mobileNav: ['bg-emvr-green-50', 'shadow-emvr-box-shadow', 'text-emvr-gray-400', 'focus:outline-none'],
			mobileMenu: [
				'bg-emvr-green-100',
				'shadow-emvr-box-shadow',
				'relative',
				'focus:outline-none',
				'focus-visible:ring-2',
				'focus-visible:ring-amber-600',
				'focus-visible:ring-offset-1',
			],
		},
		size: {
			large: 'w-56 px-8 py-4 text-base font-semibold',
			small: 'w-36 px-6 py-3 text-xs font-light',
			mobileMenu: 'w-12 h-12',
			fullWidth: 'w-full',
		},
	},
})

type intentProps = Required<Pick<ButtonVariantProps, 'intent'>>
type sizeProps = Required<Pick<ButtonVariantProps, 'size'>>

interface ButtonProps extends AriaButtonProps, intentProps, sizeProps {}

const Button: React.FC<ButtonProps> = ({ intent, size, ...props }: ButtonProps) => {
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

export default Button
