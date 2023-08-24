'use client'
import { AriaButtonProps, useButton } from 'react-aria'
import { useRef, createElement } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

const variantClassNames = cva('button font-poppins rounded-full uppercase', {
	variants: {
		intent: {
			primary: [
				'bg-emvr-green-400',
				'hover:bg-emvr-green-500',
				'shadow-emvr-box-shadow',
				'tracking-widest',
				'text-white',
			],
			secondary: ['bg-emvr-green-150', 'font-semibold', 'text-emvr-gray-400', 'hover:brightness-95'],
			icon: [
				'relative',
				'flex',
				'h-11',
				'w-11',
				'items-center',
				'justify-center',
				'rounded-full',
				'bg-emvr-gray-100',
				'p-3',
			],
		},
		size: {
			large: 'w-56 px-8 py-4 text-base font-semibold',
			small: 'w-36 px-3 py-2 text-xs font-semibold',
			fullWidth: 'w-full px-4 py-3',
			none: '',
		},
		interactability: {
			enabled: 'cursor-pointer',
			disabled: 'cursor-default',
		},
	},
	compoundVariants: [
		{
			intent: 'icon',
			interactability: 'enabled',
			class: 'shadow-emvr-box-shadow hover:bg-gray-200 text-emvr-gray-300',
		},
		{
			intent: 'icon',
			interactability: 'disabled',
			class: 'shadow-emvr-inner-shadow text-emvr-gray-200',
		},
	],
})
// create a definition for conveniently accessing all the variants
type AllVariantsDefinition = VariantProps<typeof variantClassNames>

// make the 'intent' variant required
type IntentVariantsDefinition = Required<Pick<AllVariantsDefinition, 'intent'>>
// make the 'size' variant required
type SizeVariantsDefinition = Required<Pick<AllVariantsDefinition, 'size'>>
// make the 'interactability' variant required
type InteractabilityVariantsDefinition = Required<Pick<AllVariantsDefinition, 'interactability'>>

// create a definition to hold any 'optional' or 'required' variant definitions
// that we want to expose to any instantiations of this component ('public' variants),
// but note that we may choose to make some variants only accessible
// from within this component ('private' variants)
interface PublicVariantsDefinition extends IntentVariantsDefinition, SizeVariantsDefinition {}
interface PrivateVariantsDefinition extends InteractabilityVariantsDefinition {}

type ElementDefinition = 'button' | 'div' | 'a'
interface ButtonDefinition extends AriaButtonProps, PublicVariantsDefinition {
	// we're opting not to extend 'InteractabilityOptionsDefinition' here because we're instead
	// going to use the value of 'isDisabled' to assign the relevant 'interactability'
	// classNames once we're inside of the 'Button' function / component
	element: ElementDefinition
	href?: string
	isDisabled?: boolean
	className?: string
}

export default function Button({ element, intent, size, ...props }: ButtonDefinition) {
	const buttonRef = useRef(null)
	const { buttonProps } = useButton({ ...props, elementType: element }, buttonRef)
	const { children } = props
	// manually define the 'private' variants here
	const privateVariants: PrivateVariantsDefinition = {
		interactability: props.isDisabled ? 'disabled' : 'enabled',
	}

	return (
		<>
			{/* dynamically create a JSX component based on the desired 'element' type */}
			{createElement(
				element,
				{
					...buttonProps,
					ref: buttonRef,
					className: `${variantClassNames({
						intent: intent,
						size: size,
						interactability: privateVariants.interactability,
					})} ${props.className ?? ''} transition-all`,
					// omit the 'href' attribute on any element types except for 'a's (anchors)
					href: element === 'a' ? props.href : null,
					// omit the 'disabled' attribute on any element types except for 'button's
					disabled: element === 'button' ? props.isDisabled : null,
				},
				children
			)}
		</>
	)
}
