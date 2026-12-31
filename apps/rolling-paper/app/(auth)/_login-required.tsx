import { RouteError } from '@/shared/components';
import { KakaoStartButton } from '@/shared/kakao';

export function LoginRequired() {
	return (
		<RouteError
			title="로그인이 필요해요"
			description="로그인하고 계속 이용해 주세요"
			action={<KakaoStartButton label="카카오로 로그인" />}
		/>
	);
}
