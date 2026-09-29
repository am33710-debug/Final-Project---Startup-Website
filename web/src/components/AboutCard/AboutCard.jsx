import { useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';

import './AboutCard.css';

// import editIcon from '../../assets/edit.png';

export default function AboutCard({ mentor, setMentor }) {
    const [isEditing, setIsEditing] = useState(false);
    const [desc, setDesc] = useState('');
    const [skills, setSkills] = useState('');

    if (!mentor) return <div id='about-card'>Loading...</div>

    const handleEditClick = () => {
        setDesc(mentor.desc || '');
        setSkills((mentor.skills || []).join(', ')); // add , after each element in array
        setIsEditing(true);
    };

    const handleSave = async () => {
        const token = localStorage.getItem('token');
        const { _id } = jwtDecode(token);

        const skillsArr = skills.split(',').map(s => s.trim()).filter (s => s);

        try {
            const res = await axios.patch(`/mentors/${_id}`,
                { desc, skills: skillsArr},
                { headers: { Authorization: `Bearer ${token}`} }
            );
            setMentor(res.data);
            setIsEditing(false);
        } catch (err) {
            console.log("Error updating about info:", err);
        }
    };

    return (
        <div id="about-card">
            <div id='about-card-header'>
                <h3>About</h3>
                {!isEditing && <button onClick={handleEditClick}>Edit</button>}
            </div>

            {isEditing ? (
                <div id='about-card-edit'>
                    <label>Skills</label>
                    <input
                        type='text'
                        value={skills}
                        onChange={(e) => setSkills(e.target.value)}
                    />

                    <label>Description</label>
                    <textarea
                        value={desc}
                        onChange={(e) => setDesc(e.target.value)}
                    />

                    <button onClick={handleSave}>Save</button>
                    <button onClick={() => setIsEditing(false)}>Cancel</button>
                </div>
            ) : (
                <div id='about-card-view'>
                    <p><strong>Skills:</strong> {(mentor.skills || []).join(', ') || "None Listed"}</p>
                    <p>{mentor.desc || 'No Description Provided'}</p>
                </div>
            )}
        </div>
    )
}