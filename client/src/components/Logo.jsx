import React from 'react';
import './Logo.css';

const Logo = ({ className = '', size = 'medium', withText = true, color = 'currentColor' }) => {
  return (
    <div className={`uniconnect-logo-wrapper ${size} ${className}`} style={{ color }}>
      <svg
        className="uniconnect-svg"
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M 40,80
             A 18,18 0 0,1 76,80
             L 76,120
             A 24,24 0 0,0 124,120
             L 124,85
             C 124,65 130,50 145,40
             L 160,48
             C 155,60 160,70 160,85
             L 160,120
             A 60,60 0 0,1 40,120
             Z"
          fill="currentColor"
        />
        <circle cx="152" cy="32" r="16" fill="currentColor" />
      </svg>
      {withText && <span className="uniconnect-logotext">uni connect</span>}
    </div>
  );
};

export default Logo;

