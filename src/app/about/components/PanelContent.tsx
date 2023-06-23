'use client'
import { ReactNode } from 'react'
import InfoCard from '~/components/common/card/infoCard/InfoCard'
import { InfoCardDefinition } from '~/definitions/layout/infoCard'

interface ContentProps {
	data: InfoCardDefinition[]
}

export default function PanelContent(props: ContentProps) {
	return (
		<div className="flex flex-col gap-4">
			{props.data.map((item, index) => (
				<div key={index}>
					<InfoCard
						id={item.id}
						imageUrl={item.imageUrl}
						alt={item.alt}
						heading={item.heading}
						body={item.body}
					/>
				</div>
			))}
		</div>
	)
}
