import React from 'react';

const LogoIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <rect x="2" y="4" width="20" height="16" rx="4" stroke="currentColor" strokeWidth="2" />
    <path d="M7 10h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M7 14h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export default LogoIcon;