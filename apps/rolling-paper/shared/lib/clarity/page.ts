import { type ClarityDynamicPageRoute, createClarityPageResolver } from '@dpm-core/clarity';

import { CLARITY_PAGE_ID, type ClarityPageId } from '@/shared/constants';

const STATIC_PAGE_ID_BY_PATHNAME: Partial<Record<string, ClarityPageId>> = {
	'/': CLARITY_PAGE_ID.RP_EVENT,
	'/invite/write': CLARITY_PAGE_ID.RP_COMPOSE,
	'/members': CLARITY_PAGE_ID.RP_FINDER,
	'/me': CLARITY_PAGE_ID.RP_INBOX,
	'/signup/complete': CLARITY_PAGE_ID.RP_SIGNUP_DONE,
};

const DYNAMIC_PAGE_IDS: ReadonlyArray<ClarityDynamicPageRoute<ClarityPageId>> = [
	{ pattern: /^\/gift\/[^/]+$/, pageId: CLARITY_PAGE_ID.RP_INVITE },
	{ pattern: /^\/members\/[^/]+\/write$/, pageId: CLARITY_PAGE_ID.RP_COMPOSE },
	{ pattern: /^\/members\/[^/]+$/, pageId: CLARITY_PAGE_ID.RP_PROFILE },
	{ pattern: /^\/me\/reply\/[^/]+$/, pageId: CLARITY_PAGE_ID.RP_COMPOSE },
	{ pattern: /^\/invite\/[^/]+\/rolling-papers\/write$/, pageId: CLARITY_PAGE_ID.RP_COMPOSE },
	{ pattern: /^\/invite\/[^/]+\/rolling-papers$/, pageId: CLARITY_PAGE_ID.RP_PROFILE },
	{ pattern: /^\/invite\/[^/]+$/, pageId: CLARITY_PAGE_ID.RP_INVITE },
];

export const getClarityPageId = createClarityPageResolver({
	unknownPageId: CLARITY_PAGE_ID.UNKNOWN,
	staticPages: STATIC_PAGE_ID_BY_PATHNAME,
	dynamicPages: DYNAMIC_PAGE_IDS,
});
