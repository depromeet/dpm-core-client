import type { SocialBadge, SocialBadgeType } from '@dpm-core/api';

export const SOCIAL_BADGE_MAX_COUNT = 5;
/** 서버가 허용하는 주소 길이 */
const SOCIAL_BADGE_URL_MAX_LENGTH = 2048;

/**
 * 전용 로고로 보여주는 서비스예요. 그 밖의 주소는 파비콘으로 보여줘요.
 * 티스토리와 velog는 서버에 종류가 없어서 일반 링크(GENERAL)로 저장해요.
 */
const SOCIAL_SERVICES = {
	GITHUB: { label: 'GitHub', hosts: ['github.com'], type: 'GITHUB' },
	LINKEDIN: { label: 'LinkedIn', hosts: ['linkedin.com'], type: 'LINKEDIN' },
	BEHANCE: { label: 'Behance', hosts: ['behance.net'], type: 'BEHANCE' },
	INSTAGRAM: { label: 'Instagram', hosts: ['instagram.com'], type: 'INSTAGRAM' },
	NOTION: { label: 'Notion', hosts: ['notion.site', 'notion.so', 'notion.com'], type: 'NOTION' },
	TISTORY: { label: '티스토리', hosts: ['tistory.com'], type: 'GENERAL' },
	VELOG: { label: 'velog', hosts: ['velog.io'], type: 'GENERAL' },
} as const satisfies Record<string, { label: string; hosts: string[]; type: SocialBadgeType }>;

export type SocialService = keyof typeof SOCIAL_SERVICES;

export interface SocialLink {
	type: SocialBadgeType;
	url: string;
	/** 전용 로고가 없는 일반 링크면 null이에요. */
	service: SocialService | null;
	/** 서비스 이름 또는 도메인 */
	title: string;
	/** https:// 와 www. 를 뺀 주소. 같은 링크인지 비교할 때도 써요. */
	address: string;
	origin: string;
}

const safeDecode = (value: string) => {
	try {
		return decodeURI(value);
	} catch {
		return value;
	}
};

const parseUrl = (value: string) => {
	try {
		return new URL(value);
	} catch {
		return null;
	}
};

const findService = (host: string) =>
	(Object.keys(SOCIAL_SERVICES) as SocialService[]).find((service) =>
		SOCIAL_SERVICES[service].hosts.some(
			(serviceHost) => host === serviceHost || host.endsWith(`.${serviceHost}`),
		),
	) ?? null;

/** https 주소가 아니면 null이에요. */
export const parseSocialLink = (value: string): SocialLink | null => {
	const url = parseUrl(value);
	if (url?.protocol !== 'https:' || !url.hostname.includes('.')) return null;

	const { hostname, host, pathname, search, hash, origin, href } = url;
	const service = findService(hostname.replace(/^www\./, ''));
	const domain = host.replace(/^www\./, '');

	return {
		type: service ? SOCIAL_SERVICES[service].type : 'GENERAL',
		url: href,
		service,
		title: service ? SOCIAL_SERVICES[service].label : domain,
		address: safeDecode(`${domain}${pathname.replace(/\/$/, '')}${search}${hash}`),
		origin,
	};
};

export const toSocialLinks = (badges: SocialBadge[]) =>
	badges.flatMap(({ url }) => parseSocialLink(url) ?? []);

export type LinkInputResult =
	| { status: 'empty' }
	| { status: 'error'; message: string }
	| { status: 'valid'; link: SocialLink };

/** 입력한 주소를 이미 추가한 링크와 비교해 추가할 수 있는지 알려줘요. */
export const validateLinkInput = (input: string, addedLinks: SocialLink[]): LinkInputResult => {
	const value = input.trim();
	// 'https://'를 입력하는 중에는 아직 오류로 보지 않아요.
	if ('https://'.startsWith(value.toLowerCase())) return { status: 'empty' };

	const hasScheme = /^https:\/\//i.test(value);
	const link = /\s/.test(value)
		? null
		: parseSocialLink(hasScheme ? value : `https://${value.replace(/^http:\/\//i, '')}`);

	if (!link || link.url.length > SOCIAL_BADGE_URL_MAX_LENGTH) {
		return { status: 'error', message: '주소 형식을 다시 확인해주세요' };
	}
	if (!hasScheme) {
		return { status: 'error', message: 'https로 시작하는 주소만 넣을 수 있어요' };
	}
	if (addedLinks.some(({ address }) => address === link.address)) {
		return { status: 'error', message: '이미 추가한 링크예요' };
	}
	// 서버가 일반 링크를 뺀 서비스는 하나씩만 저장해요.
	if (link.type !== 'GENERAL' && addedLinks.some(({ type }) => type === link.type)) {
		return { status: 'error', message: `${link.title} 링크는 하나만 넣을 수 있어요` };
	}
	return { status: 'valid', link };
};
