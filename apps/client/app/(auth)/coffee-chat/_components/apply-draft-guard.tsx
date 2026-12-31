'use client';

import { usePathname, useRouter } from 'next/navigation';
import { type PropsWithChildren, useEffect } from 'react';

import { isApplyScheduleFilled, isApplyStoryFilled } from '../_lib/apply';
import { COFFEE_CHAT_ROUTES } from '../_lib/coffee-chat-home';
import { useApplyFlow } from './apply-flow-provider';

export const ApplyDraftGuard = ({ children }: PropsWithChildren) => {
	const pathname = usePathname();
	const router = useRouter();
	const {
		partner: { memberId },
		draft,
		submission,
	} = useApplyFlow();
	const storyHref = COFFEE_CHAT_ROUTES.apply(memberId);
	const scheduleHref = COFFEE_CHAT_ROUTES.applySchedule(memberId);
	const openChatHref = COFFEE_CHAT_ROUTES.applyOpenChat(memberId);
	const isSchedule = pathname === scheduleHref;
	const isOpenChat = pathname === openChatHref;
	const isEarlierStep = pathname === storyHref || isSchedule;

	let redirectHref = null;
	if (isEarlierStep && submission) {
		redirectHref = COFFEE_CHAT_ROUTES.home;
	} else if ((isSchedule || isOpenChat) && !isApplyStoryFilled(draft.story)) {
		redirectHref = storyHref;
	} else if (isOpenChat && !isApplyScheduleFilled(draft)) {
		redirectHref = scheduleHref;
	}

	useEffect(() => {
		if (redirectHref) router.replace(redirectHref);
	}, [redirectHref, router]);

	return redirectHref ? null : children;
};
