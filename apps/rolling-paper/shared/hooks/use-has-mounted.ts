'use client';

import { useEffect, useState } from 'react';

export function useHasMounted() {
	const [hasMounted, setHasMounted] = useState(false);

	useEffect(() => {
		const markAsMounted = () => {
			setHasMounted(true);
		};

		markAsMounted();
	}, []);

	return hasMounted;
}
