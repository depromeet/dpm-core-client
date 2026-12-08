'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Txt } from '@depromeet/dpm-system';

import avatarRibbon from '@/public/depromeet/avatar-ribbon.webp';
import { ChevronRight } from '@/shared/components/icons';
import { FEEDBACK_URL } from '@/shared/constants';
import { useMyInfo } from '@/shared/hooks';

import { ExternalLink } from './external-link';
import { MyPageFooter } from './my-page-footer';
import { MyPageHeader } from './my-page-header';
import { WithdrawDialog } from './withdraw-dialog';

const menuItemClassName =
	'text-label-subtle flex min-h-12 w-full items-center justify-between gap-2';

export function MyPage() {
	const router = useRouter();
	const { data: member, isGuest } = useMyInfo();

	useEffect(() => {
		if (isGuest) {
			router.replace('/');
		}
	}, [isGuest, router]);

	if (isGuest || !member) {
		return <MyPageHeader />;
	}

	return (
		<>
			<MyPageHeader />
			<div className="flex flex-col gap-4 px-5 pt-5">
				<div className="flex items-center gap-3 rounded-lg bg-background-normal p-4">
					<div className="grid size-15 shrink-0 place-items-center rounded-full bg-background-strong">
						<Image src={avatarRibbon} width={48} height={48} alt="" priority />
					</div>
					<Txt as="p" variant="body1" weight="semibold" className="wrap-anywhere text-label-normal">
						{member.name}
					</Txt>
				</div>
				<section className="flex flex-col gap-2 rounded-lg bg-background-normal p-4">
					<Txt as="h2" variant="body2" weight="semibold" className="text-label-assistive">
						일반
					</Txt>
					<ul>
						<li>
							<Link href="/me" className={menuItemClassName}>
								<MenuLabel>내 롤링페이퍼</MenuLabel>
							</Link>
						</li>
						<li>
							<ExternalLink href={FEEDBACK_URL} className={menuItemClassName}>
								<MenuLabel>의견 남기기</MenuLabel>
							</ExternalLink>
						</li>
						<li>
							<button type="button" className={menuItemClassName} disabled>
								<MenuLabel>로그아웃</MenuLabel>
							</button>
						</li>
						{member.isDeeper ? null : (
							<li>
								<WithdrawDialog>
									<button type="button" className={menuItemClassName}>
										<MenuLabel>탈퇴</MenuLabel>
									</button>
								</WithdrawDialog>
							</li>
						)}
					</ul>
				</section>
			</div>
			<MyPageFooter />
		</>
	);
}

interface MenuLabelProps {
	children: string;
}

function MenuLabel({ children }: MenuLabelProps) {
	return (
		<>
			<Txt as="span" variant="body2" weight="medium">
				{children}
			</Txt>
			<ChevronRight className="shrink-0 text-icon-noraml" />
		</>
	);
}
