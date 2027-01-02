import { cn } from '@dpm-core/utils/cn';

import {
	type CoffeeChatDipperCard,
	type DipperCardSource,
	getDipperCardCtaButtons,
} from '../_lib/dipper-card';
import {
	AvailableTimesSection,
	HistoryStats,
	InterestsSection,
	IntroductionSection,
	KeywordsSection,
	NoHistoryBanner,
	ReviewSummarySection,
} from './dipper-card-body';
import { DipperCardBottomCta } from './dipper-card-bottom-cta';
import { DipperCardHeader } from './dipper-card-header';

/**
 * 디퍼 명함 (SEC-01-F05 ~ F07)
 * 커피챗을 한 적이 있으면 지표 · 요약 · 키워드를, 없으면 첫 커피챗 안내를 보여줘요.
 * 하단 CTA는 화면 아래에 고정하고, 들어온 곳(source)에 따라 버튼을 나눠요.
 */
export const DipperCardScreen = ({
	card,
	source,
	mode = 'default',
}: {
	card: CoffeeChatDipperCard;
	source: DipperCardSource;
	/** preview: 내 명함 미리보기 · 앱바 제목을 두고 하단 버튼을 모두 숨겨요. (SEC-03-F07) */
	mode?: 'default' | 'preview';
}) => {
	const { introduction, interests, availableTimes, history } = card;
	const hasProfile = Boolean(introduction) || interests.length > 0;
	const hasDetails = Boolean(history) || availableTimes.length > 0;
	const isPreview = mode === 'preview';
	const { showRollingPaper, showApply } = getDipperCardCtaButtons(source, card.apply);
	const hasCta = !isPreview && (showRollingPaper || showApply);

	return (
		<div className="flex h-dvh flex-col bg-white">
			<div className="scrollbar-hide flex-1 overflow-auto">
				<DipperCardHeader {...card} appBarTitle={isPreview ? '명함 미리보기' : undefined} />
				<main
					className={cn(
						'relative -mt-6 flex flex-col rounded-t-3xl bg-white',
						!hasCta && 'pb-safe-area',
					)}
				>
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
					{hasDetails && (!history || hasProfile) ? (
						<hr aria-hidden="true" className="h-2 border-0 bg-gray-50" />
					) : null}
					{hasDetails ? (
						<div className="flex flex-col gap-6 px-4 pt-6 pb-10">
							{history ? (
								<HistoryStats revisit={history.revisit} matching={history.matching} />
							) : null}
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
					) : null}
				</main>
			</div>
			{isPreview ? null : (
				<DipperCardBottomCta memberId={card.memberId} source={source} apply={card.apply} />
			)}
		</div>
	);
};
