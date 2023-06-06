//! This currently does not function within the app directory
'use client'
import { type AppType } from 'next/app'
import { api } from '~/utils/api'
import '~/styles/globals.css'

const MyApp: AppType = ({ Component, pageProps }) => {
	return <Component {...pageProps} />
}

export default api.withTRPC(MyApp)
