import dayjs from 'dayjs';
import koreanLocale from 'dayjs/locale/ko';

dayjs.locale(koreanLocale.name);

export const formatDateOnly = (date: Date | string) => {
	return dayjs(date).format('YYYY-MM-DD');
};

export const formatTimeOnly = (date: Date | string) => {
	return dayjs(date).format('HH:mm');
};

export const formatDotFullDate = (date: Date | string, options?: { withTime: boolean }) => {
	const format = options?.withTime ? 'YYYY.MM.DD (ddd) HH:mm' : 'YYYY.MM.DD (ddd)';
	return dayjs(date).format(format);
};

export const formatKoreanDate = (date: Date | string) => {
	return dayjs(date).format('YY년 MM월 DD일 (ddd)');
};
