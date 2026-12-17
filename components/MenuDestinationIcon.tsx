import type { SVGProps } from 'react';

export type MenuDestination = 'github' | 'linkedin' | 'resume';

// Decorative, monochrome symbols. Links supply the accessible names.
export function MenuDestinationIcon({destination,...props}:SVGProps<SVGSVGElement>&{destination:MenuDestination}){
 return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" {...props}>
 {destination==='github'?
  <path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.64-1.25-1.64-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.73 2.62 1.23 3.26 .94.1-.73.39-1.23.71-1.51-2.5-.29-5.12-1.25-5.12-5.57 0-1.23.44-2.24 1.16-3.03-.12-.29-.5-1.43.11-2.98 0 0 .95-.3 3.09 1.16a10.77 10.77 0 0 1 5.62 0c2.15-1.46 3.09-1.16 3.09-1.16.62 1.55.23 2.69.12 2.98.72.79 1.15 1.8 1.15 3.03 0 4.33-2.63 5.28-5.14 5.56.4.35.76 1.04.76 2.1v2.78c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z"/>:
 destination==='linkedin'?
 <path d="M21.6 1H2.4C1.63 1 1 1.61 1 2.36v19.28C1 22.39 1.63 23 2.4 23h19.2c.77 0 1.4-.61 1.4-1.36V2.36C23 1.61 22.37 1 21.6 1ZM7.52 19.42H4.26V8.94h3.26v10.48ZM5.89 7.51a1.89 1.89 0 1 1 0-3.78 1.89 1.89 0 0 1 0 3.78Zm13.53 11.91h-3.26v-5.1c0-1.22-.02-2.78-1.69-2.78-1.69 0-1.95 1.32-1.95 2.69v5.19H9.26V8.94h3.13v1.43h.04a3.43 3.43 0 0 1 3.09-1.7c3.3 0 3.9 2.17 3.9 5v5.75Z"/>:
 <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="4.5" y="2" width="15" height="20" rx="1.7"/><circle cx="9" cy="7.5" r="1.7"/><path d="M6.8 12v-.6a2.2 2.2 0 0 1 4.4 0v.6M13.5 7h3.4m-3.4 3.5h3.4M7.2 15h9.6m-9.6 3h9.6"/></g>}
 </svg>
}
