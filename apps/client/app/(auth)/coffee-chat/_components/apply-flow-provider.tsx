'use client';

import { createContext, type ReactNode, useContext, useRef, useState } from 'react';

import {
	type CoffeeChatApplyDraft,
	type CoffeeChatApplyPartner,
	type CoffeeChatApplyRequest,
	type CoffeeChatApplyResult,
	EMPTY_APPLY_DRAFT,
	type SubmitCoffeeChatApply,
	toApplyRequest,
} from '../_lib/apply';
import { mockSubmitApply } from '../_lib/mock-apply';

export interface CoffeeChatApplySubmission {
	request: CoffeeChatApplyRequest;
	result: CoffeeChatApplyResult;
}

interface ApplyFlowContextValue {
	partner: CoffeeChatApplyPartner;
	draft: CoffeeChatApplyDraft;
	updateDraft: (patch: Partial<CoffeeChatApplyDraft>) => void;
	/** 보내는 중이면 true예요. 이때는 다시 보내지 않아요. */
	isSubmitting: boolean;
	/** 보낸 신청. 완료 화면에서 영수증으로 보여줘요. */
	submission: CoffeeChatApplySubmission | null;
	/** 다 채웠으면 신청을 보내고 결과를 돌려줘요. 못 보내면 null이에요. */
	submit: () => Promise<CoffeeChatApplySubmission | null>;
}

const ApplyFlowContext = createContext<ApplyFlowContextValue | null>(null);

/**
 * 신청 1/3 · 2/3 · 3/3 · 완료를 감싸는 레이아웃에 두어서, 단계를 오가도 적은 내용이 남아 있게 해요.
 * 완료 전까지는 서버에 보내지 않아요.
 */
export const ApplyFlowProvider = ({
	partner,
	submitApply = mockSubmitApply,
	initialDraft = EMPTY_APPLY_DRAFT,
	initialSubmission = null,
	children,
}: {
	partner: CoffeeChatApplyPartner;
	/** 서버 API가 나오기 전까지는 목 신청 생성을 써요. */
	submitApply?: SubmitCoffeeChatApply;
	initialDraft?: CoffeeChatApplyDraft;
	initialSubmission?: CoffeeChatApplySubmission | null;
	children: ReactNode;
}) => {
	const [draft, setDraft] = useState(initialDraft);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [submission, setSubmission] = useState(initialSubmission);
	const isSubmittingRef = useRef(false);

	const updateDraft = (patch: Partial<CoffeeChatApplyDraft>) =>
		setDraft((previous) => ({ ...previous, ...patch }));

	const submit = async () => {
		const request = toApplyRequest(partner.memberId, draft);
		// 누르는 동안 한 번 더 눌러도 두 번 보내지 않아요.
		if (!request || submission || isSubmittingRef.current) return null;

		isSubmittingRef.current = true;
		setIsSubmitting(true);
		try {
			const result = await submitApply(request);
			const nextSubmission = { request, result };
			setSubmission(nextSubmission);
			return nextSubmission;
		} finally {
			isSubmittingRef.current = false;
			setIsSubmitting(false);
		}
	};

	return (
		<ApplyFlowContext.Provider
			value={{ partner, draft, updateDraft, isSubmitting, submission, submit }}
		>
			{children}
		</ApplyFlowContext.Provider>
	);
};

export const useApplyFlow = () => {
	const context = useContext(ApplyFlowContext);
	if (!context) throw new Error('useApplyFlow는 ApplyFlowProvider 안에서만 쓸 수 있어요.');
	return context;
};
