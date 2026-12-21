import { mutationOptions, onlineManager } from '@tanstack/react-query';

import { rollingPaperService } from './service';

export class OfflineWriteError extends Error {}

function writeMutationOptions<TRequest, TResult>(write: (request: TRequest) => Promise<TResult>) {
	return mutationOptions({
		// 연결 복구 시 자동으로 전송되지 않도록 오프라인에서도 즉시 실패 처리함
		networkMode: 'always',
		retry: false,
		mutationFn: async (request: TRequest) => {
			const isOffline = !onlineManager.isOnline() || !navigator.onLine;
			if (isOffline) {
				throw new OfflineWriteError();
			}

			return write(request);
		},
	});
}

export const rollingPaperMutations = {
	logout: mutationOptions({
		mutationFn: rollingPaperService.logout,
	}),
	withdraw: mutationOptions({
		mutationFn: rollingPaperService.withdraw,
	}),
	hidePendingGift: writeMutationOptions(rollingPaperService.hidePendingGift),
	markAsRead: mutationOptions({
		mutationFn: rollingPaperService.markAsRead,
	}),
	report: mutationOptions({
		mutationFn: rollingPaperService.report,
	}),
	writeToMember: writeMutationOptions(rollingPaperService.writeToMember),
	writeViaInvite: writeMutationOptions(rollingPaperService.writeViaInvite),
	writeReply: writeMutationOptions(rollingPaperService.writeReply),
	createGift: writeMutationOptions(rollingPaperService.createGift),
	confirmGift: writeMutationOptions(rollingPaperService.confirmGift),
	claimGift: writeMutationOptions(rollingPaperService.claimGift),
	createInvite: mutationOptions({
		mutationFn: rollingPaperService.createInvite,
	}),
};
