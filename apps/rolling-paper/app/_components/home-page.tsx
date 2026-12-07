'use client';

import { useEffect } from 'react';

import type { EventResponse, MyInfoResponse } from '@/shared/api/rolling-paper';
import { useMyInfo } from '@/shared/hooks';
import { useAppConfig, useAppSessionReady } from '@/shared/webview';
import { notifyScreenReady } from '@/shared/webview/notify-screen-ready';

import type { MailBoxFormat } from '../_utils/get-mailbox-format';
import { HomeCta } from './home-cta';
import { HomeHeader } from './home-header';
import { HomeHero } from './home-hero';
import { HomeNotice } from './home-notice';
import { HomeParticipateGuide } from './home-participate-guide';

interface HomePageProps {
	mailboxFormat: MailBoxFormat;
	eventStatus: EventResponse['status'];
	eventPeriod: string;
	initialMember: MyInfoResponse | null | undefined;
}

export function HomePage({
	mailboxFormat,
	eventStatus,
	eventPeriod,
	initialMember,
}: HomePageProps) {
	const { isApp } = useAppConfig();
	const isAppSessionReady = useAppSessionReady();
	const isBeforeEvent = eventStatus === 'BEFORE';
	const { data, isGuest } = useMyInfo(isAppSessionReady);
	const myInfo = isGuest ? null : data;
	const member = isAppSessionReady ? myInfo : initialMember;
	const isDeeper = member?.isDeeper === true;
	const isScreenReady = isBeforeEvent || (isAppSessionReady && member !== undefined);

	useEffect(() => {
		if (isApp && isScreenReady) {
			return notifyScreenReady();
		}
	}, [isApp, isScreenReady]);

	return (
		<div className="rp-wide-background flex flex-1 flex-col [--rp-wide-background-color:var(--color-rp-background-blush)]">
			<HomeHeader showMyPage={!isBeforeEvent && member?.isDeeper === false} />
			<HomeHero mailboxFormat={mailboxFormat} isDeeper={isDeeper} eventPeriod={eventPeriod} />
			<div className="bg-rp-background-blush relative z-10 -mt-4 rounded-t-2xl shadow">
				<HomeParticipateGuide isDeeper={isDeeper} />
				<HomeNotice />
				{member !== undefined ? <HomeCta member={member} isBeforeEvent={isBeforeEvent} /> : null}
			</div>
		</div>
	);
}
