import { useState } from 'react';

import './ThemeToggle.css';

export default function ThemeToggle() {
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

    const toggleTheme = () => {
        const next = theme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        setTheme(next);
    };

    return (
        <button type='button' className='theme-toggle' onClick={toggleTheme}>
            {theme === 'light' ? '🌙' : '☀️'}
        </button>
    )
}