import './InfoCard.css';

import defaultAvatar from '../../assets/defaultavatar.png';

export default function InfoCard({ mentor }) {
    if (!mentor) return <div id="info-card">Loading...</div>;
    return (
        <div id="info-card">
            <img id='info-card-avatar' src={mentor.avatar || defaultAvatar} alt='Mentor Avatar'/>
            <h3>{mentor.username}</h3>
            <p id='info-card-email'>{mentor.email}</p>
            <p id='info-card-phone'>{mentor.phone}</p>
        </div>
    )
}