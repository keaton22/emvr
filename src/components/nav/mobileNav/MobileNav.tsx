'use client'

import { useState } from 'react'

import { clsx } from 'clsx'

import MobileNavTrigger from './MobileNavTrigger'
import MobileNavPanel from './MobileNavPanel'

export default function MobileNav() {
	const [open, setOpen] = useState(false)
	const handlePress = () => {
		open ? (document.body.style.overflow = 'auto') : (document.body.style.overflow = 'hidden')
		setOpen((prevOpen) => {
			return !prevOpen
		})
	}

	const backdropStyles = clsx(
		`backdrop absolute left-0 top-0 h-full w-full bg-black transition-all duration-300 ease-in-out ${
			open ? 'opacity-30 z-40' : 'opacity-0 -z-40'
		}`
	)

	return (
		<>
			<div className={backdropStyles}></div>
			<MobileNavTrigger
				isOpen={open}
				handleOpen={handlePress}
			/>

			<MobileNavPanel
				isOpen={open}
				handleClose={handlePress}
			/>
		</>
	)
}
