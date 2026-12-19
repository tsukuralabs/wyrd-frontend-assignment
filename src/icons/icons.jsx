export const WarningIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2.5a1.5 1.5 0 0 1 1.3.75l9.1 15.75A1.5 1.5 0 0 1 21.1 21.25H2.9a1.5 1.5 0 0 1-1.3-2.25l9.1-15.75A1.5 1.5 0 0 1 12 2.5Zm0 6.25a1 1 0 0 0-1 1v4.25a1 1 0 1 0 2 0V9.75a1 1 0 0 0-1-1Zm0 9a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z" />
  </svg>
);

export const BlockedIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.25 11h-8.5a1 1 0 1 1 0-2h8.5a1 1 0 1 1 0 2Z" />
  </svg>
);

export const FlameIcon = ({ size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M13.3 2.3a.75.75 0 0 0-1.18.43c-.45 2.04-1.65 3.55-3.04 5.02C7.42 9.5 5.5 11.4 5.5 14.5a6.5 6.5 0 0 0 13 0c0-3.7-2.16-6.95-5.2-12.2ZM12 19a3.25 3.25 0 0 1-3.25-3.25c0-1.38.75-2.37 1.72-3.44.45-.5.9-.98 1.27-1.56.33.63.72 1.2 1.11 1.75.78 1.12 1.4 2.02 1.4 3.25A3.25 3.25 0 0 1 12 19Z" />
  </svg>
);

export const MiniFlameIcon = () => <FlameIcon size={14} />;

export const PlayIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M6.5 4.92c0-1.18 1.28-1.91 2.3-1.31l11.28 6.58a1.52 1.52 0 0 1 0 2.62L8.8 19.39c-1.02.6-2.3-.13-2.3-1.31V4.92Z" />
  </svg>
);

export const ArrowRightIcon = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8"
    />
  </svg>
);

export const BackArrowIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8"
    />
  </svg>
);

export const ChevronDown = () => (
  <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708"
    />
  </svg>
);

export const StrokeChevronDownIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="12"
    height="12"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    viewBox="0 0 16 16"
    aria-hidden="true"
  >
    <path d="M4 6l4 4 4-4" />
  </svg>
);

export const FunnelIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M1.5 1.5A.5.5 0 0 1 2 1h12a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.128.334L10 8.692V13.5a.5.5 0 0 1-.342.474l-3 1A.5.5 0 0 1 6 14.5V8.692L1.628 3.834A.5.5 0 0 1 1.5 3.5zm1 .5v1.308l4.372 4.858A.5.5 0 0 1 7 8.5v5.306l2-.666V8.5a.5.5 0 0 1 .128-.334L13.5 3.308V2z" />
  </svg>
);

export const SearchIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="14"
    height="14"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    viewBox="0 0 16 16"
    aria-hidden="true"
  >
    <circle cx="7" cy="7" r="4.75" />
    <path d="M10.5 10.5L14 14" />
  </svg>
);

export const BarChartIcon = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <rect x="2" y="10" width="2.8" height="7" rx="1" />
    <rect x="6.4" y="6" width="2.8" height="11" rx="1" />
    <rect x="10.8" y="3" width="2.8" height="14" rx="1" />
    <rect x="15.2" y="8" width="2.8" height="9" rx="1" />
  </svg>
);

export const PauseCircleIcon = () => (
  <span className="in-progress-box__icon" aria-hidden="true">
    <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor">
      <rect x="2.2" y="1.8" width="2.5" height="8.4" rx="0.9" />
      <rect x="7.3" y="1.8" width="2.5" height="8.4" rx="0.9" />
    </svg>
  </span>
);

export const CheckCircleIcon = () => (
  <span className="on-track-box__icon" aria-hidden="true">
    <svg
      width="11"
      height="11"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3.5 8.5L6.5 11.5L12.5 4.5" />
    </svg>
  </span>
);

export const DoneCircleIcon = () => (
  <span className="completed-box__icon" aria-hidden="true">
    <svg
      width="11"
      height="11"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3.5 8.5L6.5 11.5L12.5 4.5" />
    </svg>
  </span>
);

export const MenuIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M2.5 4h11M2.5 8h11M2.5 12h11" />
  </svg>
);

export const CloseIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
  </svg>
);

export const SunIcon = ({ size = 15 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <circle cx="8" cy="8" r="3" />
    <path d="M8 1.5v1.4M8 13.1v1.4M1.5 8h1.4M13.1 8h1.4M3.4 3.4l1 1M11.6 11.6l1 1M12.6 3.4l-1 1M4.4 11.6l-1 1" />
  </svg>
);

export const HalfMoonIcon = ({ size = 15 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M6.2 1.8a.5.5 0 0 1 .49.62A5.2 5.2 0 0 0 13.58 9.3a.5.5 0 0 1 .65.62A6.5 6.5 0 1 1 6.2 1.8Z" />
  </svg>
);

export const EmptyTrayIcon = ({ size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 13l3-7h12l3 7" />
    <path d="M3 13v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5" />
    <path d="M3 13h5l1.5 2.5h5L16 13h5" />
  </svg>
);
