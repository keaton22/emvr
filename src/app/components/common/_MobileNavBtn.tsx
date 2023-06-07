'use client'

import { useState } from 'react'
import { clsx } from 'clsx'

import Button from './Button'
import MobileNav from './_MobileNav'

export default function MobileNavBtn() {
	const [open, setOpen] = useState(false)
	const handlePress = () => {
		setOpen((prevOpen) => {
			return !prevOpen
		})
	}

	return (
		<>
			<Button
				intent={'mobileMenu'}
				size={'mobileMenu'}
				onPress={handlePress}
			>
				<span className="sr-only">menu</span>
				<span
					className={`bg-emvr-gray-300 absolute left-1/2  block h-1 w-2/4 translate-x-[-50%] translate-y-[-50%] rounded-full transition-all ${
						open ? 'top-1/2 rotate-45' : 'top-[15px]'
					}`}
				></span>
				<span
					className={`bg-emvr-gray-300 absolute left-1/2 top-1/2 block h-1 w-2/4 translate-x-[-50%] translate-y-[-50%] rounded-full transition-[opacity] ${
						open ? 'opacity-0' : 'opacity-100'
					}`}
				></span>
				<span
					className={`bg-emvr-gray-300  absolute left-1/2 block h-1 w-2/4 translate-x-[-50%] translate-y-[50%] rounded-full transition-all ${
						open ? 'bottom-1/2 rotate-[-45deg]' : 'bottom-[15px] '
					}`}
				></span>
			</Button>

			<div>
				<MobileNav isOpen={open} />
			</div>
		</>
	)
}
