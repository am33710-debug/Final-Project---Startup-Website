import React,{useState} from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';

import logo from '../../../assets/mentor-logo.png';
import ThemeToggle from '../ThemeToggle/ThemeToggle';

import './Navbar.css';

export default function Navbar() {
    const [menu, setMenu] = useState(false);
    // how we will implement this:
    // the nav-bar ul gets a classname open if menu is true, if not, it gets an empty(non-existent class)
    // that class will have none set to display, background, border (again, if it exists)
    const navigate = useNavigate();

    return(
        <nav id='title-bar'>
            <img src={logo} alt='Mentor Token Logo'/>

            <button
                type='button'
                id='menu'
                onClick={() => setMenu(!menu)}
            >
                ☰
            </button>

            <ul id='nav-bar' className={menu ? 'open' : ''}> 
                <li><NavLink to='/'>Home</NavLink></li>
                <li><NavLink to='/about'>About</NavLink></li>
                <li><NavLink to='/contact'>Contact</NavLink></li>
            </ul>

            <div id='buttons'>
                <ThemeToggle/>
                <Link to='/login' id='login'>Login</Link>
                <button type='button' id='get-started' className='btn-slide' onClick={() => navigate('/register')}>→ Get Started</button>
            </div>
        </nav>
    )
}