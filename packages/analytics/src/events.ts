'use client';

import ReactGA from 'react-ga4';

import { GA_ID } from './ga-id';

export const gaInit = () => {
	ReactGA.initialize(GA_ID);
};

export const gaTrackHomeEnter = (sessionId: string) => {
	ReactGA.event('home_enter', {
		session_id: sessionId,
	});
};

export const gaTrackSessionEnter = (sessionId: string) => {
	ReactGA.event('session_enter', {
		session_id: sessionId,
	});
};

export const gaTrackMyPageEnter = () => {
	ReactGA.event('mypage_enter', {});
};

export const gaTrackAttendanceSubmit = (sessionId: string, result: 'success' | 'fail') => {
	ReactGA.event('attendance_submit', {
		session_id: sessionId,
		result,
	});
};

export const gaTrackAttendanceOverride = (
	sessionId: string,
	memberId: string,
	beforeStatus: string,
	afterStatus: string,
) => {
	ReactGA.event('attendance_override', {
		session_id: sessionId,
		member_id: memberId,
		before_status: beforeStatus,
		after_status: afterStatus,
	});
};
