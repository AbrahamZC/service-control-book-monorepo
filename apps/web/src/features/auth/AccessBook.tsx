export function AccessBook() {
  return (
    <svg aria-hidden viewBox="0 0 360 300" fill="none" width="360" height="300"
      className="h-36 w-full max-w-[23rem] text-primary sm:h-44 md:h-auto">
      <circle cx="178" cy="148" r="127" fill="currentColor" opacity=".065" />
      <circle cx="178" cy="148" r="143" stroke="currentColor" opacity=".26" strokeDasharray="3 8" />
      <ellipse cx="182" cy="270" rx="122" ry="9" fill="currentColor" opacity=".1" />
      <g stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity=".65">
        <path d="M43 107h18m-9-9v18m238-54h13m-6.5-6.5v13M84 227h12m-6-6v12" />
        <circle cx="73" cy="61" r="4" /><circle cx="313" cy="170" r="5" />
      </g>
      <g transform="rotate(-10 150 148)">
        <rect x="99" y="55" width="144" height="196" rx="12" fill="currentColor" />
        <rect x="87" y="48" width="149" height="196" rx="12" fill="var(--color-primary-soft)" stroke="currentColor" strokeWidth="2" />
        <path d="M102 237h114" stroke="currentColor" strokeWidth="2" opacity=".3" />
        <rect x="87" y="40" width="149" height="191" rx="12" fill="currentColor" />
        <path d="M111 40v191" stroke="white" opacity=".35" strokeWidth="2" />
        {[62, 90, 118, 146, 174, 202].map(y => <g key={y}>
          <circle cx="100" cy={y} r="5" fill="var(--color-primary-hover)" />
          <path d={`M80 ${y}h20`} stroke="white" strokeWidth="5" strokeLinecap="round" />
        </g>)}
        <rect x="125" y="60" width="91" height="33" rx="4" fill="white" />
        <path d="M137 72h66m-66 10h41" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        <path d="M124 246v20l9-6 9 6v-20" fill="var(--color-primary-hover)" />
      </g>
      <g transform="rotate(7 214 164)" stroke="currentColor" strokeWidth="2">
        <rect x="145" y="103" width="146" height="112" rx="11" fill="var(--color-primary-hover)" opacity=".18" stroke="none" />
        <rect x="144" y="95" width="146" height="112" rx="11" fill="white" />
        <rect x="200" y="104" width="33" height="6" rx="3" fill="var(--color-primary-soft)" />
        <circle cx="183" cy="158" r="26" stroke="none" fill="var(--color-primary-soft)" />
        <circle cx="183" cy="151" r="9" fill="currentColor" />
        <path d="M166 176c0-18 34-18 34 0-9 10-25 10-34 0" stroke="none" fill="currentColor" />
        <path d="M223 139h42" strokeWidth="6" strokeLinecap="round" />
        <path d="M223 154h35m-35 13h24" strokeWidth="4" strokeLinecap="round" opacity=".35" />
      </g>
      <path d="M255 172c13 10 23 13 35 15v23c0 20-15 34-35 42-20-8-35-22-35-42v-23c14-2 24-6 35-15Z"
        fill="currentColor" stroke="white" strokeWidth="5" strokeLinejoin="round" />
      <path d="m240 210 10 10 20-22" stroke="white" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
