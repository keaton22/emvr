import Nav from '~/components/nav/Nav'
import Footer from '~/components/footer/Footer'
import Provider from './Provider'
import BackgroundImage from '~/components/BackgroundImage'
import Script from 'next/script'

export default function WebsiteLayout({ children }: { children: React.ReactNode }) {
	return (
		<>
			<Provider>
				<div className="relative min-h-screen bg-gradient-to-bl from-emvr-green-200 via-emvr-green-100 to-emvr-green-50 bg-cover bg-no-repeat">
					<BackgroundImage />
					<div className="relative flex min-h-screen flex-col p-6 sm:px-14 lg:px-32">
						<div className="mb-14 lg:mb-24">
							<header className="mb-14 lg:mb-24">
								<Nav />
							</header>
							<main>{children}</main>
						</div>
						<footer className="mt-auto">
							<Footer />
						</footer>
					</div>
					<div className="container">
						<Script
							src={`https://www.googletagmanager.com/gtag/js?id=${process.env
								.NEXT_PUBLIC_GOOGLE_ANALYTICS!}`}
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
				</div>
			</Provider>
		</>
	)
}
