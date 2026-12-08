import { mutationOptions } from '@tanstack/react-query';

import { rollingPaperService } from './service';

export const rollingPaperMutations = {
	withdraw: mutationOptions({
		mutationFn: rollingPaperService.withdraw,
	}),
	markAsRead: mutationOptions({
		mutationFn: rollingPaperService.markAsRead,
	}),
	report: mutationOptions({
		mutationFn: rollingPaperService.report,
	}),
	writeToMember: mutationOptions({
		mutationFn: rollingPaperService.writeToMember,
	}),
	writeViaInvite: mutationOptions({
		mutationFn: rollingPaperService.writeViaInvite,
	}),
	writeReply: mutationOptions({
		mutationFn: rollingPaperService.writeReply,
	}),
	createInvite: mutationOptions({
		mutationFn: rollingPaperService.createInvite,
	}),
};
