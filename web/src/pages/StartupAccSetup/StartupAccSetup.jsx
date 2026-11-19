import {useState, useRef} from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';

import './StartupAccSetup.css';

import rocket from '../../assets/rocket.png';
import mentorWhite from '../../assets/mentor-logo-white.png';
import mentorIcon from '../../assets/mentor-icon.png';
import avatar1 from '../../assets/avatar1.png';
import avatar2 from '../../assets/avatar2.png';

export default function StartupAccSetup() {
    const location = useLocation();
    const { email, password, role } = location.state || {}; // passed from Register.jsx
    
    const navigate = useNavigate();

    const [error, setError] = useState('');
    const [avatar, setAvatar] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(null);
    const fileInputRef = useRef(null);

    const [startupName, setStartupName] = useState('');
    const [legalRepresentative, setLegalRepresentative] = useState('');
    const [businessAddress, setBusinessAddress] = useState('');
    const [invitedMembers, setInvitedMembers] = useState('');

    // Function to register the user then navigate him to /dashboard
    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');

        if (!startupName) {
            setError("Please enter a name for the startup");
            return;
        }
        if (!legalRepresentative) {
            setError("Please enter a Legal Representative for the Startup")
            return;
        }
        if (!businessAddress) {
            setError("Please enter a Business Address for the Startup");
            return;
        }
        
        try {
            const formData = new FormData();
            formData.append('email', email);
            formData.append('password', password);
            formData.append("role", role);
            formData.append("startupName", startupName);
            formData.append("legalRepresentative", legalRepresentative);
            formData.append("businessAddress", businessAddress);
            formData.append("invitedMembers", invitedMembers);
            if (avatar) formData.append('logo', avatar);

            const res = await axios.post(
                'http://localhost:10000/auth/register',
                formData,
                { headers: {'Content-Type': 'multipart/form-data' }} // we change the headers because we send files too
            );
            navigate('/login'); // navigate to login because upon registration, user needs to login to get JWT
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || "Something went wrong. Try again");
        }
    }

    // Function to upload avatar(image)
    const handleAvatar = (e) => {
        const file = e.target.files[0]; // first in the e files array 
        if (!file) return; // check if exists
        // set to states for the file itself and it's preview (expanded image view)
        setAvatar(file); 
        setAvatarPreview(URL.createObjectURL(file));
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
    
                <h2>SETUP STARTUP ACCOUNT</h2>
    
                <div id='img-upload'>
                    <div className='avatar-circle' onClick={() => fileInputRef.current.click()}>
                        <img
                            src={avatarPreview || avatar1}
                            alt='avatar'
                            className={avatarPreview ? 'avatar-preview-img' : 'avatar-placeholder-img'}
                        />
                        <img src={avatar2} className='avatar-badge-img'/>
                    </div>
                    <input
                        ref={fileInputRef}
                        type='file'
                        accept='image/*'
                        className='avatar-input-hidden'
                        onChange={handleAvatar}
                    />
                </div>
    
                <form method='post' onSubmit={handleRegister}>
                    <fieldset>
                        <legend>Startup Name</legend>
                        <input
                            placeholder='Startup Name'
                            value={startupName}
                            onChange={(e) => {setStartupName(e.target.value)}}
                        />
                    </fieldset>

                    <fieldset>
                        <legend>Legal Representative</legend>
                        <input
                            placeholder='Legal Representative'
                            value={legalRepresentative}
                            onChange={(e) => {setLegalRepresentative(e.target.value)}}
                        />
                    </fieldset>

                    <fieldset>
                        <legend>Business Address</legend>
                        <input
                            placeholder='Business Address'
                            value={businessAddress}
                            onChange={(e) => {setBusinessAddress(e.target.value)}}
                        />
                    </fieldset>

                    <fieldset>
                        <legend>Invite Mentors via email</legend>
                        <input
                            placeholder='mentor1@example.com'
                            value={invitedMembers}
                            onChange={(e) => {setInvitedMembers(e.target.value)}}
                        />
                    </fieldset>
    
                    {error && <p id='err-message'>{error}</p>}
    
                    <button type='submit' className='btn-slide right-side-button'>Register</button>
    
                    <p id='policy-part'>
                        Before registering, please read our <span id='policy'>Privacy Policy</span>
                    </p>
                </form>
                </div>
            </div>
        )
}