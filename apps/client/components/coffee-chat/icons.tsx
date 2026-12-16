import type { ComponentProps } from 'react';

type IconProps = Omit<ComponentProps<'svg'>, 'children'>;

/** 앱바 · 내 커피챗 */
export const MyCoffeeChatIcon = (props: IconProps) => (
	<svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true" {...props}>
		<path
			d="M13 23.5C18.799 23.5 23.5 18.799 23.5 13C23.5 7.20101 18.799 2.5 13 2.5C7.20101 2.5 2.5 7.20101 2.5 13C2.5 18.799 7.20101 23.5 13 23.5Z"
			fill="currentColor"
		/>
		<path
			d="M13 14.2C14.9882 14.2 16.6 12.5882 16.6 10.6C16.6 8.61178 14.9882 7 13 7C11.0118 7 9.40002 8.61178 9.40002 10.6C9.40002 12.5882 11.0118 14.2 13 14.2Z"
			fill="white"
		/>
		<path
			d="M6.90002 20.3C8.30002 17.8 10.5 16.6 13 16.6C15.5 16.6 17.7 17.8 19.1 20.3C17.5 21.8 15.4 22.6 13 22.6C10.6 22.6 8.50002 21.8 6.90002 20.3Z"
			fill="white"
		/>
	</svg>
);

/** 앱바 · 알림 */
export const NotificationIcon = (props: IconProps) => (
	<svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true" {...props}>
		<path
			d="M14 4.20001C10.4 4.20001 7.7 7.00001 7.7 10.6V14.4L5.9 17.6C5.5 18.3 6 19.1 6.8 19.1H21.2C22 19.1 22.5 18.3 22.1 17.6L20.3 14.4V10.6C20.3 7.00001 17.6 4.20001 14 4.20001Z"
			fill="currentColor"
		/>
		<path
			d="M11.4 20.7H16.6C16.6 22.2 15.4 23.4 14 23.4C12.6 23.4 11.4 22.2 11.4 20.7Z"
			fill="currentColor"
		/>
	</svg>
);

/** 상단 카드 · 장소 */
export const PinIcon = (props: IconProps) => (
	<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" {...props}>
		<path
			d="M8 14.2C8 14.2 3.2 10 3.2 6.60002C3.2 4.00002 5.3 1.90002 8 1.90002C10.7 1.90002 12.8 4.00002 12.8 6.60002C12.8 10 8 14.2 8 14.2ZM8 8.20002C8.42435 8.20002 8.83131 8.03145 9.13137 7.7314C9.43143 7.43134 9.6 7.02437 9.6 6.60002C9.6 6.17568 9.43143 5.76871 9.13137 5.46865C8.83131 5.1686 8.42435 5.00002 8 5.00002C7.57565 5.00002 7.16869 5.1686 6.86863 5.46865C6.56857 5.76871 6.4 6.17568 6.4 6.60002C6.4 7.02437 6.56857 7.43134 6.86863 7.7314C7.16869 8.03145 7.57565 8.20002 8 8.20002Z"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

/** 상단 카드 · 오픈채팅 */
export const ChatIcon = (props: IconProps) => (
	<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" {...props}>
		<path
			d="M5.26668 13.3333C6.53906 13.986 8.00273 14.1628 9.39394 13.8318C10.7851 13.5009 12.0124 12.6839 12.8545 11.5281C13.6966 10.3723 14.0983 8.9538 13.9871 7.5281C13.8758 6.1024 13.2591 4.7633 12.2479 3.75212C11.2367 2.74093 9.8976 2.12416 8.4719 2.01293C7.0462 1.90171 5.62766 2.30335 4.47189 3.14549C3.31612 3.98762 2.49914 5.21486 2.16816 6.60607C1.83718 7.99727 2.01397 9.46094 2.66668 10.7333L1.33334 14.6667L5.26668 13.3333Z"
			stroke="currentColor"
			strokeWidth="1.46667"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

/** 상단 카드 · 토크 메뉴 링크 */
export const ChevronRightSmallIcon = (props: IconProps) => (
	<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" {...props}>
		<path
			d="M6 4L10 8L6 12"
			stroke="currentColor"
			strokeWidth="1.33333"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

/** 디퍼 명함 · 커피챗 가능한 시간 */
export const ClockIcon = (props: IconProps) => (
	<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" {...props}>
		<circle cx="9" cy="9" r="7.31" stroke="currentColor" strokeWidth="1.8" />
		<path
			d="M9 5.4V9.2L11.4 10.6"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

/** 디퍼 명함 · 한 줄 후기 요약 */
export const QuoteIcon = (props: IconProps) => (
	<svg width="20" height="16" viewBox="0 0 20 16" fill="none" aria-hidden="true" {...props}>
		<path
			d="M0 16V9.6C0 7.73 0.33 6.05 1 4.56C1.7 3.07 2.68 1.73 3.95 0.53L6.53 1.9C5.67 2.85 5.03 3.84 4.6 4.88C4.2 5.9 4 6.94 4 8H8.4V16H0ZM11.6 16V9.6C11.6 7.73 11.93 6.05 12.6 4.56C13.3 3.07 14.28 1.73 15.55 0.53L18.13 1.9C17.27 2.85 16.63 3.84 16.2 4.88C15.8 5.9 15.6 6.94 15.6 8H20V16H11.6Z"
			fill="currentColor"
		/>
	</svg>
);

/** 디퍼 명함 · 로고나 파비콘이 없는 링크 */
export const LinkIcon = (props: IconProps) => (
	<svg width="10" height="10" viewBox="12 12 10 10" fill="none" aria-hidden="true" {...props}>
		<path
			d="M15.7407 18.2593C15.9751 18.4972 16.2544 18.6862 16.5625 18.8152C16.8705 18.9442 17.2012 19.0106 17.5352 19.0106C17.8691 19.0106 18.1998 18.9442 18.5079 18.8152C18.8159 18.6862 19.0953 18.4972 19.3296 18.2593L21.2185 16.3704C21.6944 15.8945 21.9618 15.249 21.9618 14.5759C21.9618 13.9029 21.6944 13.2574 21.2185 12.7815C20.7426 12.3056 20.0971 12.0382 19.4241 12.0382C18.751 12.0382 18.1055 12.3056 17.6296 12.7815L17 13.4111"
			stroke="currentColor"
			strokeWidth="1.46667"
			strokeLinecap="round"
		/>
		<path
			d="M18.2593 15.7408C18.0249 15.5028 17.7456 15.3138 17.4375 15.1848C17.1295 15.0558 16.7988 14.9894 16.4648 14.9894C16.1308 14.9894 15.8002 15.0558 15.4921 15.1848C15.1841 15.3138 14.9047 15.5028 14.6704 15.7408L12.7815 17.6296C12.3056 18.1056 12.0382 18.751 12.0382 19.4241C12.0382 20.0971 12.3056 20.7426 12.7815 21.2185C13.2574 21.6944 13.9029 21.9618 14.5759 21.9618C15.249 21.9618 15.8945 21.6944 16.3704 21.2185L17 20.5889"
			stroke="currentColor"
			strokeWidth="1.46667"
			strokeLinecap="round"
		/>
	</svg>
);

/** 커피챗 신청 · 날짜 칸 */
export const CalendarIcon = (props: IconProps) => (
	<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" {...props}>
		<rect
			x="2.6"
			y="3.6"
			width="12.8"
			height="11.8"
			rx="2"
			stroke="currentColor"
			strokeWidth="1.35"
		/>
		<path
			d="M2.6 7.2H15.4M6 2.2V4.8M12 2.2V4.8"
			stroke="currentColor"
			strokeWidth="1.35"
			strokeLinecap="round"
		/>
	</svg>
);

/** 커피챗 신청 · 장소 칸 */
export const MapPinIcon = (props: IconProps) => (
	<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" {...props}>
		<path
			d="M15 7.5C15 12 9 16.5 9 16.5C9 16.5 3 12 3 7.5C3 5.9087 3.63214 4.38258 4.75736 3.25736C5.88258 2.13214 7.4087 1.5 9 1.5C10.5913 1.5 12.1174 2.13214 13.2426 3.25736C14.3679 4.38258 15 5.9087 15 7.5Z"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<circle cx="9" cy="7.5" r="2.25" stroke="currentColor" strokeWidth="1.5" />
	</svg>
);

/** 커피챗 신청 · 날짜 · 시간 칸 오른쪽 화살표 */
export const ChevronDownSmallIcon = (props: IconProps) => (
	<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" {...props}>
		<path
			d="M4 6L8 10L12 6"
			stroke="currentColor"
			strokeWidth="1.2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);
