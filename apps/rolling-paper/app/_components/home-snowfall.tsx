'use client';

import { useEffect, useRef } from 'react';

import { Snowfall } from '@/shared/components';

export function HomeSnowfall() {
	const layerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const layer = layerRef.current;
		if (!layer || typeof IntersectionObserver === 'undefined') {
			return;
		}

		const observer = new IntersectionObserver(([entry]) => {
			if (entry) {
				layer.toggleAttribute('data-snowfall-paused', !entry.isIntersecting);
			}
		});
		observer.observe(layer);

		return () => observer.disconnect();
	}, []);

	return <Snowfall ref={layerRef} placement="section" />;
}
