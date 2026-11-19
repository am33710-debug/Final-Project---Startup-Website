import {useState, useEffect} from "react";
import { Link, useNavigate } from 'react-router-dom';

import './Register.css';

import rocket from '../../assets/rocket.png';
import mentorWhite from '../../assets/mentor-logo-white.png';
import mentorIcon from '../../assets/mentor-icon.png';

// NOTE:
// Frontend: Setup the Mentor/StartupAccSetup pages (CSS included)
// Backend: Setup the routing for MentorAccSetup (again, watch for user(s) = mentor(s))


export default function Register() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState();
    const [role, setRole] = useState('');
    const navigate = useNavigate();

    // States for password checking
    const [hasMinLength, setHasMinLength] = useState(false);
    const [hasNumberOrSymbol, setHasNumberOrSymbol] = useState(false);
    const [noEmailInPassword, setNoEmailInPassword] = useState(false);
    const [strength, setStrength] = useState('');

    // Regexes for password checking
    const minLengthRegex = /^.{8,}$/;
    const numberOrSymbolRegex = /[0-9\W]/;

    // useEffect so that everytime a change happens for email/pw this is activated 
    useEffect(() => {
        // test password for minLengthRegex and numberOrSymbolRegex condition
        const lengthOk = minLengthRegex.test(password); 
        const numberOrSymbolOk = numberOrSymbolRegex.test(password);

        let emailOk = false;
        const emailPrefix = email.split('@')[0]; // split the phrase at @
        if (password.length > 0 && emailPrefix.length > 0)
            // check if password contains @ (all to lowercase so no exceptions)
            emailOk = !password.toLowerCase().includes(emailPrefix.toLowerCase());
        else if (password.length > 0)
            // we check again if password field is blank, if not, assign true
            emailOk = true;

        // if checks are passed as successful, assign 
        setHasMinLength(lengthOk);
        setHasNumberOrSymbol(numberOrSymbolOk);
        setNoEmailInPassword(emailOk);

        // this part writes Weak, Medium, Strong to password strength
        // depending on how many of the previous conditions are met
        // those conditions being: lengthOk, emailOk, numberOrSymbolOk
        let passedCount = 0;
        if (lengthOk) passedCount++
        if (numberOrSymbolOk) passedCount++
        if (emailOk) passedCount++

        if (password.length === 0)
            setStrength('');
        else if (passedCount <= 1)
            setStrength('Weak');
        else if (passedCount === 2)
            setStrength('Medium');
        else 
            setStrength('Strong');
    }, [email, password]); // for each time email & password are changed

    // function that handles the continue button
    const handleContinue = async (e) => {
        e.preventDefault(); // no refreshing
        setError('');

        if (!role) {
            setError('Please select an account type.');
            return;
        }
        if (!email) {
            setError('Please enter you email.');
            return;
        }
        if (!hasMinLength || !hasNumberOrSymbol || !noEmailInPassword) {
            setError('Please make sure the requirements are met by your password.');
            return;
        }

        // POST to backend using axios will be done on the separate pages
        if (role === 'startup')
            navigate('/register/startup-details', { state: { email, password, role }});
        else 
            navigate('/register/mentor-details', { state: { email, password, role }});
    }

    return(
        <div id='login-page'>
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
                <img src={mentorIcon} alt='icon' className="right-logo"/>
                
                <h2>CHOOSE ACCOUNT TYPE</h2>
                <div id='account-type'>
                    <div
                        className={role === 'startup' ? 'account-option startup-active' : 'account-option'}
                        onClick={() => setRole('startup')}
                    >
                        <h4>Startup</h4>
                    </div>

                    <div
                        className={role === 'mentor' ? 'account-option mentor-active' : 'account-option'}
                        onClick={() => setRole('mentor')}
                    >
                        <h4>Mentor</h4>
                    </div>
                </div>

                <form method="post" onSubmit={handleContinue}>
                    <fieldset>
                        <legend>Email</legend>
                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </fieldset>

                    <fieldset>
                        <legend>Password</legend>
                        <input
                            type='password'
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </fieldset>

                    {/* UI password-checklist using state vars and ternary operator assigning classes */}
                    {password.length > 0 && (
                        // the className here is dynamic, so depending on the value of strength, that class is assigned:
                        // We have .weak .medium .strong
                        <p id='password-strength' className={strength.toLowerCase()}>
                            Password Strength: {strength}
                        </p>
                    )}

                    <ul id='password-checklist'>
                        <li className={noEmailInPassword ? 'checklist-item valid' : 'checklist-item'}>
                            Cannot contain your name or email address
                        </li>
                        <li className={hasMinLength ? 'checklist-item valid' : 'checklist-item'}>
                            At least 8 characters
                        </li>
                        <li className={hasNumberOrSymbol ? 'checklist-item valid' : 'checklist-item'}>
                            Contains a number or symbol
                        </li>
                    </ul>

                    {error && <p id='err-message'>{error}</p>}

                    <button type="submit" className="btn-slide right-side-button">Continue</button>
                </form>

                <p className="already-have-account">Already have an account? <Link to='/login'>Login.</Link></p>
            </div>
        </div>
    )
}