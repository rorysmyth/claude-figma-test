import React, { useState, useEffect } from 'react';
import './ThemeToggle.css';

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Check initial theme
    const theme = document.documentElement.getAttribute('data-theme');
    setIsDark(theme === 'dark');
  }, []);

  const toggleTheme = () => {
    const newTheme = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    setIsDark(!isDark);
  };

  return (
    <div className="theme-toggle">
      <button
        className={`theme-option ${!isDark ? 'active' : ''}`}
        onClick={() => {
          if (isDark) toggleTheme();
        }}
        title="Light mode"
      >
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
          <path d="M10 3V1M10 19V17M17 10H19M1 10H3M15.657 4.343L17.071 2.929M2.929 17.071L4.343 15.657M15.657 15.657L17.071 17.071M2.929 2.929L4.343 4.343" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          <circle cx="10" cy="10" r="4" stroke="currentColor" strokeWidth="2"/>
        </svg>
        <span>Light</span>
      </button>
      <button
        className={`theme-option ${isDark ? 'active' : ''}`}
        onClick={() => {
          if (!isDark) toggleTheme();
        }}
        title="Dark mode"
      >
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
          <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <span>Dark</span>
      </button>
    </div>
  );
}
