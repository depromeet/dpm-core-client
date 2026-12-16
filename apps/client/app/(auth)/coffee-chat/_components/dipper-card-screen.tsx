import { cn } from '@dpm-core/shared';

import type { CoffeeChatDipperCard } from '../_lib/dipper-card';
import {
	AvailableTimesSection,
	HistoryStats,
	InterestsSection,
	IntroductionSection,
	KeywordsSection,
	NoHistoryBanner,
	ReviewSummarySection,
} from './dipper-card-body';
import { DipperCardHeader } from './dipper-card-header';

/**
 * 디퍼 명함 (SEC-01-F05 ~ F06)
 * 커피챗을 한 적이 있으면 지표 · 요약 · 키워드를, 없으면 첫 커피챗 안내를 보여줘요.
 * 하단 CTA는 진입 경로별 버튼을 다루는 이슈에서 붙여요.
 */
export const DipperCardScreen = ({ card }: { card: CoffeeChatDipperCard }) => {
	const { introduction, interests, availableTimes, history } = card;
	const hasProfile = Boolean(introduction) || interests.length > 0;

	return (
		<div className="scrollbar-hide h-dvh overflow-auto bg-white">
			<DipperCardHeader {...card} />
			<main className="pb-safe-area relative -mt-6 flex flex-col rounded-t-3xl bg-white">
				{history ? null : (
					<div className={cn('px-4 pt-6', !hasProfile && 'pb-6')}>
						<NoHistoryBanner />
					</div>
				)}
				{hasProfile ? (
					<div className="flex flex-col gap-6 px-4 py-6">
						{introduction ? <IntroductionSection introduction={introduction} /> : null}
						{interests.length > 0 ? <InterestsSection interests={interests} /> : null}
					</div>
				) : null}
				<hr aria-hidden="true" className="h-2 border-0 bg-gray-50" />
				<div className="flex flex-col gap-6 px-4 pt-6 pb-10">
					{history ? <HistoryStats revisit={history.revisit} matching={history.matching} /> : null}
					{availableTimes.length > 0 ? (
						<AvailableTimesSection availableTimes={availableTimes} />
					) : null}
					{history?.reviewSummary ? (
						<ReviewSummarySection reviewSummary={history.reviewSummary} />
					) : null}
					{history && history.keywords.stats.length > 0 ? (
						<KeywordsSection keywords={history.keywords} />
					) : null}
				</div>
			</main>
		</div>
	);
};
