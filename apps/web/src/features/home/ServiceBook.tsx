export function ServiceBook() {
  return (
    <svg aria-hidden viewBox="0 0 330 216" width="330" height="216" fill="none"
      className="-my-4 hidden h-auto w-2/5 max-w-[20rem] shrink-0 text-primary sm:block">
      <ellipse cx="173" cy="110" rx="126" ry="77" fill="var(--color-primary-soft)" />
      <ellipse cx="170" cy="184" rx="105" ry="7" fill="currentColor" opacity=".09" />
      <path d="M34 126H16m9-9v18m255-84h14m-7-7v14M69 47H57m6-6v12" stroke="currentColor"
        opacity=".5" strokeWidth="2.5" strokeLinecap="round" />
      <g transform="rotate(-12 140 108)">
        <rect x="86" y="33" width="109" height="145" rx="9" fill="currentColor" opacity=".19" />
        <rect x="86" y="33" width="109" height="145" rx="9" stroke="currentColor" strokeWidth="2" />
      </g>
      <g transform="rotate(8 167 102)" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round">
        <rect x="110" y="26" width="119" height="151" rx="10" fill="currentColor" />
        <rect x="116" y="22" width="119" height="149" rx="9" fill="white" />
        <path d="M132 23v147" opacity=".3" />
        {[45, 70, 95, 120, 145].map(y => (
          <path key={y} d={`M105 ${y}h18`} strokeWidth="5" strokeLinecap="round" />
        ))}
        <path d="M148 43h59" strokeWidth="6" strokeLinecap="round" />
        {[62, 92, 122].map(y => (
          <g key={y} transform={`translate(146 ${y})`}>
            <rect width="16" height="16" rx="3" fill="var(--color-primary-soft)" strokeWidth="1.5" />
            <path d="M4 8l3 3 6-7" strokeLinecap="round" />
            <path d="M26 5h41M26 12h28" strokeWidth="3.5" strokeLinecap="round" opacity=".36" />
          </g>
        ))}
      </g>
      <circle cx="225" cy="148" r="29" stroke="white" strokeWidth="5" fill="currentColor" />
      <path d="M212 148l9 9 17-18" stroke="white" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
