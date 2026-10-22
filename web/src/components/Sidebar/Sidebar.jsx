import { useNavigate, NavLink } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

import './Sidebar.css';

import mentorLogo from '../../assets/mentor-icon.png';
import profile from '../../assets/profile.png';
import disc from '../../assets/disc.png';
import logout from '../../assets/logout.png';
import squares from '../../assets/squares.png';
import ai from '../../assets/chat-bot.png';

export default function Sidebar() {
    const token = localStorage.getItem('token');
    const { role } = token ? jwtDecode(token) : {};
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('aiMessages'); // remove the saved AI messages from the assistant when logging out
        navigate('/login');
    }

    return(
        <div>
            <div id='sidebar'>
                <div id='mentor-token'>
                    <img src={mentorLogo}/>
                    <h1>Mentor Token</h1>
                </div>

                {role === "mentor" ? 
                <div>
                    <NavLink to='/dashboard' id='dashboard-section' end className='sidebar-item'>
                        <img src={squares}/>
                        <p>Dashboard</p>
                    </NavLink>
                    <NavLink to='/dashboard/my-stats' id='mystats-section' className='sidebar-item'>
                        <img src={profile}/>
                        <p>My Stats</p>
                    </NavLink>
                    <NavLink to='/dashboard/job-feed' id='jobfeed-section' className='sidebar-item'>
                        <img src={disc}/>
                        <p>Job Feed</p>
                    </NavLink>
                    <NavLink to='/dashboard/ai-assistant' className='sidebar-item'>
                        <img src={ai}/>
                        <p>AI Assistant</p>
                    </NavLink>
                </div> : 
                <div>
                    <NavLink to='/dashboard' end className='sidebar-item'>
                        <img src={squares}/>
                        <p>Dashboard</p>
                    </NavLink>
                    <NavLink to='/dashboard/mentors' className='sidebar-item'>
                        <img src={profile}/>
                        <p>Mentors</p>
                    </NavLink>
                    <NavLink to='/dashboard/jobs' className='sidebar-item'>
                        <img src={disc}/>
                        <p>Jobs</p>
                    </NavLink>
                    <NavLink to='/dashboard/ai-assistant' className='sidebar-item'>
                        <img src={ai}/>
                        <p>AI Assistant</p>
                    </NavLink>
                </div>}

                <div id='logout-card' className='sidebar-item logout-item' onClick={handleLogout}>
                    <img src={logout}/>
                    <p>Logout</p>
                </div>
            </div>
        </div>
    )
}