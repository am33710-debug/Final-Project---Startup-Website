import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';

import './Topbar.css';

import defaultAvatar from '../../assets/defaultavatar.png';
import ThemeToggle from '../layout/ThemeToggle/ThemeToggle';

export default function Topbar({ mentor, setMentor, role, startup, setStartup }) {
    const [dropdownOpen, setDropDownOpen] = useState(false);
    const fileInputRef = useRef(null); // to keep the image uploaded as a file (for preview/styling)
    const navigate = useNavigate(); // to navigate for the search bar
    const clickOutDropdown = useRef(null); // remove the dropdown when you click outside it

    // For search bar caching and filtering 
    const [items, setItems] = useState([]); // items = mentors || jobs
    const [query, setQuery] = useState(''); // query that filters by user input

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token || !role) return;

        const url = role === 'mentor' ? '/jobs?status=Open' : '/mentors';

        axios.get(url, {
            headers: { Authorization : `Bearer ${token}` }
        })
            .then(res => {
                // console.log(res.data);
                setItems(res.data);
            })
            .catch(err => console.log("Error fetching search data:", err));
    }, [role]);

    // this runs on every re-render -> every keystore = re-render
    const results = query.trim() === '' ? [] : items.filter(item => {
        const q = query.trim().toLowerCase();

        // items are jobs
        if (role === 'mentor') 
            return item.title?.toLowerCase().includes(q) 
                || item.description?.toLowerCase().includes(q);
        
        // items are mentors
        return item.username?.toLowerCase().includes(q)
                || item.skills?.some(skill => skill.toLowerCase().includes(q));
    }).slice(0, 4); // show at most 4 results (from 0 to 3 indexes)

    const handleResultClick = (item) => {
        setQuery('');

        if (role === 'mentor') 
            // item = job + pass state to router through navigate so JobFeed can read it
            navigate('/dashboard/job-feed', { state: { openJob: item} }); 
        else
            navigate(`/dashboard/mentors/${item._id}`); // item = mentor
    }

    // If you click outside the dropdown, it hides
    const handleOutClick = (e) => {
    if (!clickOutDropdown.current?.contains(e.target)) 
        setQuery('');
    };

    useEffect(() => {
        document.addEventListener('mousedown', handleOutClick);
        return () => document.removeEventListener('mousedown', handleOutClick);
    }, []);

    // For Avatar functionality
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
            <div id='search-wrapper' ref={clickOutDropdown}>
                <input 
                    type='text' 
                    id='search-bar' 
                    placeholder={role === 'mentor' ? 'Search jobs' : "Search mentors"}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Escape' ? setQuery('') : ''}
                />

                {query.trim() !== '' && (
                    <div id='search-dropdown'>
                        {results.length > 0 ? (
                            results.map(item => (
                                <div
                                    className='search-result'
                                    key={item._id}
                                    onClick={() => handleResultClick(item)}
                                >
                                    <img
                                        src={(role === 'mentor' ? item.companyId?.logo : item.avatar) || defaultAvatar}
                                    />
                                    <div className='search-result-text'>
                                        <p className='search-result-title'>
                                            {role === 'mentor' ? item.title : item.username}
                                        </p>
                                        <p className='search-result-sub'>
                                            {role === 'mentor' ? item.description : item.skills?.join(', ')}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className='no-jobs'>No results found</p>
                        )}
                    </div>
                )}
            </div>

            <div id='topbar-profile'>
                <ThemeToggle/>
                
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