import React from 'react';

const SUALogo: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.5}
  >
    {/* Upward arrow head, symbolizing growth */}
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 11.5l5-5 5 5" />
    {/* Arrow shaft */}
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 17.5V6.5" />
    {/* Line with a gap, representing breaking through a barrier */}
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 11.5h4m8 0h4" />
  </svg>
);

export default SUALogo;
