import {useState} from "react";
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

import './Login.css';

import rocket from '../../assets/rocket.png';
import mentorWhite from '../../assets/mentor-logo-white.png';
import mentorIcon from '../../assets/mentor-icon.png';

const API_URL = `http://localhost:10000`;

export default function Login() {
    const [email, setEmail] = useState();
    const [password, setPassword] = useState();
    const [error, setError] = useState();
    const navigate = useNavigate();

    const [resetMessage, setResetMessage] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const res = await axios.post(`${API_URL}/auth/login`, { email, password });
            const { token } = res.data;
            localStorage.setItem('token', token);
            localStorage.removeItem('aiMessages'); // start every login with a fresh start
            navigate('/dashboard');
        } catch (err) {
            setError(err.message || "Login Failed. Try again");
        }
    }

    const handleForgotPassword = async (e) => {
        e.preventDefault();
        setError('');
        setResetMessage('');
        try {
            const res = await axios.post(`${API_URL}/auth/forgot-password`, { email });
            setResetMessage("Reset email sent!");
            setTimeout(() => setResetMessage(''), 5000);
        } catch (err) {
            setError("Something went wrong when sending mail. Try again");
        }
    }

    return(
        <div id="login-page">
            <div id='left-side'>
                <div id="left-text">
                    <h1>GROW<br/>YOUR<br/>STARTUP!</h1>
                    <h3>MONITORING AND EVALUATING IS NOW EASY!</h3>
                </div>

                <img src={rocket} alt='rocket' className="rocket-img"/>

                <div id='left-footer'>
                    <img src={mentorWhite} alt='logo'/>
                    <p id='web'>mentortoken.com</p>
                </div>
            </div>

            <div id='right-side'>
                <img src={mentorIcon} alt='icon' className="right-icon"/>

                <h2>LOG IN TO MENTOR TOKEN</h2>
                <p className="right-subtitle">Enter you email and pass to login.</p>

                <form method='post' onSubmit={handleLogin}>
                    <fieldset className={error ? 'input-error' : ''}>
                        <legend>Email</legend>
                        <input
                            type='email'
                            placeholder='Email'
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </fieldset>

                    <fieldset className={error ? 'input-error' : ''}>
                        <legend>Password</legend>
                        <input
                            type='password'
                            placeholder='Password'
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </fieldset>
                    <p className="forgot-password" onClick={handleForgotPassword}>
                        Forgot Password
                    </p>

                    { error && <p className="login-error">Wrong Email or Password!</p>}

                    { resetMessage && <p className="login-success">{resetMessage}</p>}

                    <button type='submit' className="btn-slide login-button">Log in</button>
                </form>

                <p className='register-text'>Don't have an account? <Link to='/register'><span className='register-link'>Register.</span></Link></p>
                {/* <p className='register-text' onClick={() => navigate('/home')}>Return home</p> */}
            </div>
        </div>
    )
}