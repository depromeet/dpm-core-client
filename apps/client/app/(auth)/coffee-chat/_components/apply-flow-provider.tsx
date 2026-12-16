'use client';

import { createContext, type ReactNode, useContext, useState } from 'react';

import {
	type CoffeeChatApplyDraft,
	type CoffeeChatApplyPartner,
	EMPTY_APPLY_DRAFT,
} from '../_lib/apply';

interface ApplyFlowContextValue {
	partner: CoffeeChatApplyPartner;
	draft: CoffeeChatApplyDraft;
	updateDraft: (patch: Partial<CoffeeChatApplyDraft>) => void;
}

const ApplyFlowContext = createContext<ApplyFlowContextValue | null>(null);

/**
 * 신청 1/2 · 2/2를 감싸는 레이아웃에 두어서, 단계를 오가도 적은 내용이 남아 있게 해요.
 * 완료 전까지는 서버에 보내지 않아요.
 */
export const ApplyFlowProvider = ({
	partner,
	initialDraft = EMPTY_APPLY_DRAFT,
	children,
}: {
	partner: CoffeeChatApplyPartner;
	initialDraft?: CoffeeChatApplyDraft;
	children: ReactNode;
}) => {
	const [draft, setDraft] = useState(initialDraft);

	const updateDraft = (patch: Partial<CoffeeChatApplyDraft>) =>
		setDraft((previous) => ({ ...previous, ...patch }));

	return (
		<ApplyFlowContext.Provider value={{ partner, draft, updateDraft }}>
			{children}
		</ApplyFlowContext.Provider>
	);
};

export const useApplyFlow = () => {
	const context = useContext(ApplyFlowContext);
	if (!context) throw new Error('useApplyFlow는 ApplyFlowProvider 안에서만 쓸 수 있어요.');
	return context;
};
