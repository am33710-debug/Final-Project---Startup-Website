import { useState, useRef } from 'react';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';

import './Topbar.css';

import defaultAvatar from '../../assets/defaultavatar.png';

export default function Topbar({ mentor, setMentor, role, startup, setStartup }) {
    const [dropdownOpen, setDropDownOpen] = useState(false);
    const fileInputRef = useRef(null); // to keep the image uploaded as a file (for preview/styling)

    const handleAvatarClick = () => {
        setDropDownOpen(prev => !prev); // set to opposite boolean value
    };

    const handleChangePictureClick = () => {
        fileInputRef.current.click(); // when clicked (.current points to the hidden input at the end of this file)
        setDropDownOpen(false); // set this to false
    };

    // function to change the profile image of the mentor
    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const token = localStorage.getItem('token');
        const { _id } = jwtDecode(token);

        const formData = new FormData();
        formData.append('avatar', file); // add it in a FormData type which will be sent to the backend for processing
        
        if (role === 'mentor') {
            try {
                const res = await axios.patch(`/mentors/${_id}`, formData, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    }
                });
                setMentor(res.data); // update the avatar everywhere through the passed state
            } catch (err) {
                console.log("Error updating avatar:", err);
            }
        }

        if (role === 'startup') {
            try {
                const res = await axios.patch(`/startups/${_id}`, formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setStartup(res.data);
            } catch (err) {
                console.log("Error updating avatar:", err);
            }
        }
    }

    return (
        <div id='topbar'>
            <input type='text' id='search-bar' placeholder='Search...'/>

            <div id='topbar-profile'>
                <img
                    id='topbar-avatar'
                    src={(role === 'startup' ? startup?.logo : mentor?.avatar) || defaultAvatar }
                    alt={`${role} Avatar`}
                    onClick={handleAvatarClick}
                />
                
                {dropdownOpen && (
                    <div id='avatar-dropdown'>
                        <p onClick={handleChangePictureClick}>Change Picture</p>
                    </div>
                )}

                <input
                    type='file'
                    ref={fileInputRef} // due to this ref, .current points to this hidden input
                    style={{ display: 'none' }}
                    accept='image/*'
                    onChange={handleFileChange}
                />
            </div>
        </div>
    )
}