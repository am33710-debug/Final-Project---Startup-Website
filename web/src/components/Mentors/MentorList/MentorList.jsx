import './MentorList.css';

import MentorCard from '../MentorCard/MentorCard';

const countByStatus = (mentor, status) => {
    return mentor.acceptedJobs?.filter(job => job.status === status).length ?? 0;
    // ?? return 0 instead of crashing if acceptedJobs aren't found - Error handling
}

export default function MentorList({ mentors, activeFilter }) {
    if (mentors.length === 0)
        return <div className='no-mentors'>No mentors found</div>;
    
    let displayedMentors = mentors; 
    
    if (activeFilter === 'assigned' || activeFilter === 'finished') {
        const status = activeFilter === 'assigned' ? 'in_progress' : 'done';

        displayedMentors = [...mentors].sort(
            (a,b) => countByStatus(b, status) - countByStatus(a, status)
        );
    }

    return(
        <div className='mentor-list'>
            {displayedMentors.map(mentor => (
                <MentorCard key={mentor._id} mentor={mentor}/>
            ))}
        </div>
    )
}