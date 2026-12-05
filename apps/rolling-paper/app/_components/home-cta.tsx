'use client';

import Link from 'next/link';
import { Button, Txt } from '@depromeet/dpm-system';

import styles from './home-cta.module.css';
/**
 * TODO
 * 로그인 O
 * 	디퍼면 롤링페이퍼 쓰기 버튼 노출
 * 	외부인이면 초대장 보내기 버튼 노출
 * 로그인 X
 * 	디퍼면 로그인 후 홈 or 내 롤페로 이동
 * 	외부인이면 로그인 -> 닉네임 -> 회원가입 완료 화면(초대장 보내기, 홈/내 롤페 페이지 이동 버튼)
 * 		회원가입 이미 한 상태면 로그인 후 홈 or 내 롤페로 이동
 *
 * 버튼 디자인 바꾸기
 * 로그인 안했을 때 내 롤링페이퍼는 어떻게 보여줄지 의논
 */
export function HomeCta() {
	return (
		<footer className={`rp-wide-background ${styles.footer}`}>
			<Button asChild variant="secondary" size="lg" className="bg-rp-navy text-rp-label-on-navy">
				<Link href="/members">롤링페이퍼 쓰기</Link>
			</Button>
			<Button
				asChild
				variant="none"
				size="lg"
				className="bg-rp-accent-normal text-rp-label-on-sora"
			>
				<Link href="/me">
					내 롤링페이퍼{' '}
					<Txt
						as="span"
						variant="caption1"
						weight="bold"
						className="bg-rp-navy text-rp-accent-normal grid size-4 place-items-center rounded-full"
					>
						2
					</Txt>
				</Link>
			</Button>
		</footer>
	);
}
