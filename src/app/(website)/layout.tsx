import Nav from '~/components/nav/Nav'
import Footer from '~/components/footer/Footer'
import Provider from './Provider'
import Script from 'next/script'

export default function WebsiteLayout({ children }: { children: React.ReactNode }) {
	// console.log(process.env.DB_HOST)
	return (
		<>
			<Provider>
				<header className="mb-14 lg:mb-24">
					<Nav />
				</header>
				<main>{children}</main>
				<Footer />
				<div className="container">
					<Script
						src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS!}`}
					/>
					<Script id="google-analytics">
						{`
							window.dataLayer = window.dataLayer || [];
          					function gtag(){dataLayer.push(arguments);}
          					gtag('js', new Date());
 
          					gtag('config', '${process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS!}');
        				`}
					</Script>
				</div>
			</Provider>
		</>
	)
}
