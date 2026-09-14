import { useNavigate} from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

import './Sidebar.css';

import mentorLogo from '../../assets/mentor-icon.png';
import profile from '../../assets/profile.png';
import disc from '../../assets/disc.png';
import logout from '../../assets/logout.png';
import squares from '../../assets/squares.png';

export default function Sidebar() {
    const token = localStorage.getItem('token');
    const { role } = token ? jwtDecode(token) : {};

    return(
        <div>
            <div id='sidebar'>
                <div id='mentor-token'>
                    <img src={mentorLogo}/>
                    <h1>Mentor Token</h1>
                </div>

                {role === "mentor" ? 
                <div>
                    <div id='dashboard-section' className='sidebar-item'>
                        <img src={squares}/>
                        <p>Dashboard</p>
                    </div>
                    <div id='mentors-section' className='sidebar-item'>
                        <img src={profile}/>
                        <p>Mentors</p>
                    </div>
                    <div id='jobs-section' className='sidebar-item'>
                        <img src={disc}/>
                        <p>Jobs</p>
                    </div>
                </div> : 
                <div>
                    <div id='dashboard-section' className='sidebar-item'>
                        <img src={squares}/>
                        <p>Dashboard</p>
                    </div>
                    <div id='mystats-section' className='sidebar-item'>
                        <img src={profile}/>
                        <p>My stats</p>
                    </div>
                    <div id='jobfeed-section' className='sidebar-item'>
                        <img src={disc}/>
                        <p>Job Feed</p>
                    </div>
                </div>}

                <div id='logout-card' className='sidebar-item logout-item'>
                    <img src={logout}/>
                    <p>Logout</p>
                </div>
            </div>
        </div>
    )
}