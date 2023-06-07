import Button from './Button'

interface MobileNavTriggerDefinition {
	isOpen: boolean
	handleOpen: () => void
}

export default function MobileNavTrigger({ isOpen, handleOpen }: MobileNavTriggerDefinition) {
	return (
		<button
			className="bg-emvr-green-100 shadow-emvr-box-shadow relative h-12 w-12 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-1"
			onClick={handleOpen}
		>
			<span className="sr-only">`${isOpen ? 'close menu' : 'menu'}`</span>
			<span
				className={`bg-emvr-gray-300 absolute left-1/2  block h-1 w-2/4 translate-x-[-50%] translate-y-[-50%] rounded-full transition-all ${
					isOpen ? 'top-1/2 rotate-45' : 'top-[15px]'
				}`}
			></span>
			<span
				className={`bg-emvr-gray-300 absolute left-1/2 top-1/2 block h-1 w-2/4 translate-x-[-50%] translate-y-[-50%] rounded-full transition-[opacity] ${
					isOpen ? 'opacity-0' : 'opacity-100'
				}`}
			></span>
			<span
				className={`bg-emvr-gray-300  absolute left-1/2 block h-1 w-2/4 translate-x-[-50%] translate-y-[50%] rounded-full transition-all ${
					isOpen ? 'bottom-1/2 rotate-[-45deg]' : 'bottom-[15px] '
				}`}
			></span>
		</button>
	)
}
