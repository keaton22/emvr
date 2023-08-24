import { clsx } from 'clsx'

interface MobileNavTriggerPropsDefinition {
	isOpen: boolean
	handleOpen: () => void
}

export default function MobileNavTrigger({ isOpen, handleOpen }: MobileNavTriggerPropsDefinition) {
	const buttonStyles = clsx(
		`relative z-50 h-12 w-12 rounded-full bg-emvr-green-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-1 ${
			isOpen ? 'shadow-xl' : 'shadow-emvr-box-shadow'
		}`
	)
	return (
		<button
			className={buttonStyles}
			onClick={handleOpen}
			tabIndex={0}
		>
			{/* screen reader only - for accessibility purposes */}
			<span className="sr-only">`${isOpen ? 'close menu' : 'menu'}`</span>
			{/* top line of hamburger menu */}
			<span
				className={`absolute left-1/2 block  h-1 w-2/4 translate-x-[-50%] translate-y-[-50%] rounded-full bg-emvr-gray-300 transition-all ${
					isOpen ? 'top-1/2 rotate-45' : 'top-[15px]'
				}`}
			></span>
			{/* middle line of hamburger menu */}
			<span
				className={`absolute left-1/2 top-1/2 block h-1 w-2/4 translate-x-[-50%] translate-y-[-50%] rounded-full bg-emvr-gray-300 transition-[opacity] ${
					isOpen ? 'opacity-0' : 'opacity-100'
				}`}
			></span>
			{/* bottom line of hamburger menu */}
			<span
				className={`absolute  left-1/2 block h-1 w-2/4 translate-x-[-50%] translate-y-[50%] rounded-full bg-emvr-gray-300 transition-all ${
					isOpen ? 'bottom-1/2 rotate-[-45deg]' : 'bottom-[15px] '
				}`}
			></span>
		</button>
	)
}
