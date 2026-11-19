import { useNavigate } from 'react-router-dom';

import laptop from '../../assets/laptop.png';

import logos1 from '../../assets/logos1.png';
import logos2 from '../../assets/logos2.png';
import rocket from '../../assets/rocket.png';

import rocketIcon from '../../assets/icons/rocket-icon.png';
import perfIcon from '../../assets/icons/perf-icon.png';
import rewIcon from '../../assets/icons/rew-icon.png';
import bookIcon from '../../assets/icons/book-icon.png';

import womanClock from '../../assets/woman-clock.png';
import mentors from '../../assets/mentors.png';

import './Home.css';

// Notes about fixes needed:
// 1 - Footer needs to occupy the entire width of the page

export default function Home() {
    const navigate = useNavigate();
    return (
        <div>
            <div id='hero'>
                <div id='hero-text'>
                    <h1>
                        Grow Your StartUp! <br />
                        Monitoring and Evaluating now is easy!
                    </h1>
                    <p>Welcome to Mentor Token, where we redefine the dynamics of start-up success</p>

                    <div id='hero-buttons'>
                        <button type='button' className='btn-primary' onClick={() => navigate('/register')}>→ Get Started</button>
                        <button type='button' className='btn-slide-in btn-secondary' onClick={() => navigate('/contact')}>Get in Touch</button>
                    </div>
                </div>

                <img src={laptop} alt='Laptop'/>
            </div>

            <div id='company-logos'>
                <img src={logos1} alt='First Row Logos'/>
                <img src={logos2} alt='Second Row Logos'/>
            </div>

            <h2 id='trust'>More than 25+ Startups around the world trust Mentor Token.</h2>

            <div id='features-section'>
                <img src={rocket} alt='Rocket' id='rocket'/>
                <h2>FEATURES</h2>
                <h1>
                    Boost Your Startup's Journey: <br/>
                    Discover Mentor Token's Robust Features
                </h1>

                <div id='feature-cards'>
                    <div className='feature-card'>
                        <img src={rocketIcon}/>
                        <h2>Goal Setting</h2>
                        <p>Set clear and achievable goals</p>
                    </div>

                    <div className='feature-card'>
                        <img src={perfIcon}/>
                        <h2>Performance Tracking</h2>
                        <p>Monitor mentor performance in real time</p>
                    </div>

                    <div className='feature-card'>
                        <img src={rewIcon}/>
                        <h2>Reward System</h2>
                        <p>Motivate mentors with a secure and rewarding token</p>
                    </div>

                    <div className='feature-card'>
                        <img src={bookIcon}/>
                        <h2>Knowledge Library</h2>
                        <p>Access a compehensive knowledge library</p>
                    </div>
                </div>
            </div>

            <h1 id='success-tab'>Every <span id='success'>success</span> is rewarded!</h1>

            <div id='mentors-section'>
                <img src={womanClock} id='woman-clock'/>

                <img src={mentors} id='mentors'/>
            </div>
        </div>
    )
}