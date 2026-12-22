import {
	type ClarityActionIdOf,
	type ClarityPageIdOf,
	defineClarityActionIds,
	defineClarityPageIds,
} from '@dpm-core/clarity';

export const CLARITY_PAGE_ID = defineClarityPageIds({
	UNKNOWN: 'unknown',
	RP_EVENT: 'rp_event',
	RP_FINDER: 'rp_finder',
	RP_PROFILE: 'rp_profile',
	RP_COMPOSE: 'rp_compose',
	RP_INBOX: 'rp_inbox',
	RP_INVITE: 'rp_invite',
	RP_SIGNUP_DONE: 'rp_signup_done',
});

export type ClarityPageId = ClarityPageIdOf<typeof CLARITY_PAGE_ID>;

export const CLARITY_ACTION_ID = defineClarityActionIds(CLARITY_PAGE_ID, {
	RP_EVENT: {
		WRITE_CLICK: 'write_click',
		INBOX_CLICK: 'inbox_click',
	},
	RP_FINDER: {
		DIPPER_CLICK: 'dipper_click',
	},
	RP_PROFILE: {
		VIEW: 'view',
		WRITE_CLICK: 'write_click',
	},
	RP_COMPOSE: {
		VIEW: 'view',
		REPLY_VIEW: 'reply_view',
		SEND_CLICK: 'send_click',
		SEND_CONFIRM: 'send_confirm',
		SEND_SUCCESS_PUBLIC: 'send_success_public',
		SEND_SUCCESS_SECRET: 'send_success_secret',
		REPLY_SEND_SUCCESS: 'reply_send_success',
		SEND_FAIL: 'send_fail',
	},
	RP_INBOX: {
		RECEIVED_VIEW: 'received_view',
		SENT_VIEW: 'sent_view',
		HIGHLIGHT_OPEN: 'highlight_open',
		AUTHOR_CLICK: 'author_click',
		REPLY_CLICK: 'reply_click',
	},
	RP_INVITE: {
		WITH_LETTER_CLICK: 'with_letter_click',
		LINK_ONLY_CLICK: 'link_only_click',
	},
	RP_SIGNUP_DONE: {},
});

export type ClarityActionId = ClarityActionIdOf<typeof CLARITY_ACTION_ID>;
