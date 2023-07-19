'use client'

import { SSRProvider } from 'react-aria'

interface Props {
	children: React.ReactNode
}

export default function Provider({ children }: Props) {
	return <SSRProvider>{children}</SSRProvider>
}
