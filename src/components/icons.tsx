type P = { className?: string };
const base = (className = "h-5 w-5") => ({ className, fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 1.8, "aria-hidden": true });

export const PhoneIcon = ({ className }: P) => (
  <svg {...base(className)}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.28 6.72 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.37c0-.52-.35-.97-.85-1.09l-4.42-1.1a1.12 1.12 0 0 0-1.17.42l-.97 1.29a1.13 1.13 0 0 1-1.21.38 12.04 12.04 0 0 1-7.14-7.14 1.13 1.13 0 0 1 .38-1.21l1.29-.97c.36-.27.52-.73.42-1.17L6.97 3.6a1.13 1.13 0 0 0-1.09-.85H4.5A2.25 2.25 0 0 0 2.25 5v1.75Z" /></svg>
);
export const WhatsAppIcon = ({ className = "h-5 w-5" }: P) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.64-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.29A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.16-3.48-8.41Z" /></svg>
);
export const FacebookIcon = ({ className = "h-5 w-5" }: P) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07" /></svg>
);
export const MapPinIcon = ({ className }: P) => (
  <svg {...base(className)}><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.14-7.5 11.25-7.5 11.25S4.5 17.64 4.5 10.5a7.5 7.5 0 1 1 15 0Z" /></svg>
);
export const TruckIcon = ({ className }: P) => (
  <svg {...base(className)}><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.38a1.13 1.13 0 0 1-1.13-1.13V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.13c.62 0 1.13-.5 1.09-1.12a17.9 17.9 0 0 0-3.21-9.42 2.06 2.06 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.18v-.96c0-.57-.42-1.05-.99-1.12a48.6 48.6 0 0 0-10.02 0c-.57.07-.99.55-.99 1.12v7.64m12 0V7.57m0 6.68H2.25" /></svg>
);
export const ShieldIcon = ({ className }: P) => (
  <svg {...base(className)}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.04A11.96 11.96 0 0 1 3.6 6 12 12 0 0 0 3 9.75c0 5.59 3.82 10.29 9 11.62 5.18-1.33 9-6.03 9-11.62 0-1.31-.21-2.57-.6-3.75h-.15c-3.2 0-6.1-1.25-8.25-3.29Z" /></svg>
);
export const ScaleIcon = ({ className }: P) => (
  <svg {...base(className)}><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v17.25m0 0c-1.47 0-2.87.26-4.17.75H16.17A11.9 11.9 0 0 0 12 20.25ZM18.75 4.97A48.42 48.42 0 0 0 12 4.5c-2.29 0-4.55.16-6.75.47m13.5 0c1.01.14 2.01.32 3 .52m-3-.52 2.62 10.73c.12.5-.11 1.03-.6 1.2a5.99 5.99 0 0 1-4.04 0c-.48-.17-.72-.7-.6-1.2L18.75 4.97Zm-16.5.52c.99-.2 1.99-.38 3-.52m0 0 2.62 10.73c.12.5-.11 1.03-.6 1.2a5.99 5.99 0 0 1-4.04 0c-.48-.17-.72-.7-.6-1.2L5.25 4.97Z" /></svg>
);
export const ClockIcon = ({ className }: P) => (
  <svg {...base(className)}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
);
export const CheckIcon = ({ className }: P) => (
  <svg {...base(className)}><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
);
export const ArrowRightIcon = ({ className }: P) => (
  <svg {...base(className)}><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" /></svg>
);
export const SearchIcon = ({ className }: P) => (
  <svg {...base(className)}><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.2-5.2m0 0A7.5 7.5 0 1 0 5.2 5.2a7.5 7.5 0 0 0 10.6 10.6Z" /></svg>
);
export const CalculatorIcon = ({ className }: P) => (
  <svg {...base(className)}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 15.75V18m-7.5-6.75h.01v.01h-.01v-.01Zm0 2.25h.01v.01h-.01v-.01Zm0 2.25h.01v.01h-.01v-.01Zm0 2.25h.01v.01h-.01V18Zm2.5-6.75h.01v.01h-.01v-.01Zm0 2.25h.01v.01h-.01v-.01Zm0 2.25h.01v.01h-.01v-.01Zm0 2.25h.01v.01h-.01V18Zm2.5-6.75h.01v.01h-.01v-.01Zm0 2.25h.01v.01h-.01v-.01Zm2.5-2.25h.01v.01h-.01v-.01Zm0 2.25h.01v.01h-.01v-.01ZM8.25 6h7.5v2.25h-7.5V6ZM12 2.25c-1.89 0-3.76.1-5.6.29C5.3 2.66 4.5 3.6 4.5 4.71V19.5a2.25 2.25 0 0 0 2.25 2.25h10.5a2.25 2.25 0 0 0 2.25-2.25V4.71c0-1.1-.8-2.05-1.9-2.17A54.5 54.5 0 0 0 12 2.25Z" /></svg>
);
export const MenuIcon = ({ className }: P) => (
  <svg {...base(className)}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" /></svg>
);
