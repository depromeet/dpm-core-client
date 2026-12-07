import { mutationOptions } from '@tanstack/react-query';

import { rollingPaperService } from './service';

export const rollingPaperMutations = {
	writeToMember: mutationOptions({
		mutationFn: rollingPaperService.writeToMember,
	}),
	createInvite: mutationOptions({
		mutationFn: rollingPaperService.createInvite,
	}),
};
