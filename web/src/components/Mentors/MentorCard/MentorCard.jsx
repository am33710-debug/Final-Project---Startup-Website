import { useNavigate } from 'react-router-dom';

import './MentorCard.css';

export default function MentorCard({ mentor }) {
    const navigate = useNavigate();

    return(
        <div className='mentor-card'>
            <img src={mentor.avatar}/>

            <div className='mentor-info'>
                <h3 className='mentor-name'>{mentor.username}</h3>
                <p className='mentor-phone'>{mentor.phone}</p>
                <p className='mentor-details'>{mentor.skills}</p>
                <p className='mentor-details'>{mentor.desc}</p>
            </div>

            <button onClick={() => navigate(`/dashboard/mentors/${mentor._id}`)}>
                View Mentor
            </button>
        </div>
    )
}