'use client';

import { createContext, useContext } from 'react';

export const RecipientWriteHrefContext = createContext<string | null>(null);

export function useRecipientWriteHref() {
	const writeHref = useContext(RecipientWriteHrefContext);

	if (writeHref === null) {
		throw new Error('작성 링크는 RecipientPage 하위에서 사용해야 합니다.');
	}

	return writeHref;
}
