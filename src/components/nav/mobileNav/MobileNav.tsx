'use client'

import { useState } from 'react'
import { clsx } from 'clsx'
import FocusTrap from 'focus-trap-react'
import { useWindowSize } from 'usehooks-ts'

import MobileNavTrigger from './MobileNavTrigger'
import MobileNavPanel from './MobileNavPanel'

export default function MobileNav() {
	const [open, setOpen] = useState(false)
	const { width: windowWidth } = useWindowSize()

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
			<FocusTrap
				active={open ? true : false}
				focusTrapOptions={{ escapeDeactivates: false }}
			>
				<div
					className="outer-div"
					tabIndex={0}
				>
					<MobileNavTrigger
						isOpen={open}
						handleOpen={handlePress}
					/>
					<MobileNavPanel
						isOpen={open}
						handleClose={handlePress}
					/>
				</div>
			</FocusTrap>
		</>
	)
}
