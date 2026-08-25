import React from 'react';
import { Link } from 'react-router-dom';

import mentorLogo from '../../../assets/mentor-logo.png';
import linkedin from '../../../assets/linkedin.png';
import twitter from '../../../assets/twitter.png';
import facebook from '../../../assets/facebook.png';

import './Footer.css';


export default function Footer() {
    return (
        <footer id='footer-bar'>
            <div id='upper-level'>
                <div className='card'>
                    <img src={mentorLogo} alt='mentor-logo'/>
                    <h3>With Mentor Token, every failure transforms into an opportunity.</h3>
                </div>

                <div className='card'>
                    <h2>Pages</h2>
                    <ul id='nav'>
                        <li><Link to='/home'>Home</Link></li>
                        <li><Link to='/about'>About</Link></li>
                    </ul>
                </div>

                <div className='card'>
                    <h2>Contact</h2>
                    <h3>info@mentortoken.com</h3>
                    <h3>+(389) 123 456 789 </h3>
                </div>

                <div className='card'>
                    <h2>Follow Us</h2>
                    <a href="https://linkedin.com/company/mentortoken" target='_blank'>
                        <img src={linkedin} alt='LinkedIn'/>
                    </a>
                    <a href="https://twitter.com/company/mentortoken" target='_blank'>
                        <img src={twitter} alt='Twitter'/>
                    </a>
                    <a href="https://facebook.com/company/mentortoken" target='_blank'>
                        <img src={facebook} alt='Facebook'/>
                    </a>
                </div>
            </div>
            <hr/>
            <h3>@ 2024 Mentor Token. All Rights Reserved</h3>
        </footer>
    )
}