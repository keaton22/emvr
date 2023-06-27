'use client'

import { useState } from 'react'

import MobileNavTrigger from './MobileNavTrigger'
import MobileNavPanel from './MobileNavPanel'

export default function MobileNav() {
	const [open, setOpen] = useState(false)
	const handlePress = () => {
		setOpen((prevOpen) => {
			return !prevOpen
		})
	}

	return (
		<>
			<MobileNavTrigger
				isOpen={open}
				handleOpen={handlePress}
			/>
			<div>
				<MobileNavPanel
					isOpen={open}
					handleClose={handlePress}
				/>
			</div>
		</>
	)
}
