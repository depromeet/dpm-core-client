'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Plus } from '@dpm-core/shared';

import { useOpenExternalUrl } from '@/hooks/use-open-external-url';
import { getMySocialBadgesQuery } from '@/remotes/queries/member';

import { SOCIAL_BADGE_MAX_COUNT, toSocialLinks } from '../_lib/social-badge';
import { SocialBadgeLogo, SocialBadgeLogoSkeleton } from './social-badge-logo';

const SOCIAL_BADGE_EDIT_PATH = '/my-page/social-badges';

/** 내 프로필 카드의 소셜 배지 줄. 조회에 실패하면 이 줄만 숨겨요. */
export const SocialBadgeRow = () => {
	const { data, isError } = useQuery(getMySocialBadgesQuery);
	const { openExternalUrl } = useOpenExternalUrl();

	if (isError && !data) return null;

	const links = data ? toSocialLinks(data.data.badges) : null;

	if (links?.length === 0) {
		return (
			<Link
				href={SOCIAL_BADGE_EDIT_PATH}
				className="my-1 flex h-8 items-center justify-center gap-1 rounded-full bg-primary-extralight text-body2 font-semibold text-primary-normal"
			>
				<Plus className="size-4" aria-hidden="true" />
				소셜 배지
			</Link>
		);
	}

	return (
		<div className="flex items-center justify-between rounded-xl bg-background-subtle px-4 py-2">
			{links ? (
				<ul aria-label="소셜 배지" className="flex gap-2 max-[359px]:gap-1">
					{links.map((link) => (
						<li key={link.url} className="flex">
							<button
								type="button"
								aria-label={`${link.title} 열기`}
								onClick={() => openExternalUrl(link.url)}
								className="-m-[5px] flex size-11 cursor-pointer items-center justify-center rounded-full"
							>
								<SocialBadgeLogo link={link} />
							</button>
						</li>
					))}
					{links.length < SOCIAL_BADGE_MAX_COUNT ? (
						<li className="flex">
							<Link
								href={SOCIAL_BADGE_EDIT_PATH}
								aria-label="소셜 배지 추가"
								className="-m-[5px] flex size-11 items-center justify-center rounded-full"
							>
								<span className="flex size-[34px] items-center justify-center rounded-full border border-dashed border-line-normal text-label-assistive">
									<Plus className="size-4" aria-hidden="true" />
								</span>
							</Link>
						</li>
					) : null}
				</ul>
			) : (
				<output aria-label="소셜 배지 불러오는 중" className="flex gap-2 max-[359px]:gap-1">
					{Array.from({ length: SOCIAL_BADGE_MAX_COUNT }, (_, index) => (
						<SocialBadgeLogoSkeleton key={index} />
					))}
				</output>
			)}
			<Link
				href={SOCIAL_BADGE_EDIT_PATH}
				aria-label="소셜 배지 편집"
				className="-m-3 flex size-11 items-center justify-center text-[#8B95A1]"
			>
				<PencilIcon />
			</Link>
		</div>
	);
};

const PencilIcon = () => (
	<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
		<path
			d="M10.2792 4.545L2.7275 12.0967L1.6975 15.9383L1.02 18.4692C1.00118 18.5399 1.00128 18.6143 1.02027 18.6849C1.03927 18.7556 1.0765 18.82 1.12824 18.8718C1.17998 18.9235 1.2444 18.9607 1.31506 18.9797C1.38572 18.9987 1.46013 18.9988 1.53083 18.98L4.06 18.3017L7.9025 17.2717H7.90333L15.455 9.72L10.28 4.545H10.2792ZM18.5775 5.42L14.5808 1.4225C14.5035 1.34505 14.4117 1.2836 14.3106 1.24167C14.2095 1.19975 14.1011 1.17817 13.9917 1.17817C13.8822 1.17817 13.7739 1.19975 13.6728 1.24167C13.5717 1.2836 13.4798 1.34505 13.4025 1.4225L11.34 3.48417L16.5158 8.66L18.5775 6.5975C18.655 6.52018 18.7164 6.42834 18.7583 6.32724C18.8003 6.22615 18.8218 6.11778 18.8218 6.00833C18.8218 5.89889 18.8003 5.79052 18.7583 5.68942C18.7164 5.58833 18.655 5.49649 18.5775 5.41917"
			fill="currentColor"
			fillRule="evenodd"
			clipRule="evenodd"
		/>
	</svg>
);
