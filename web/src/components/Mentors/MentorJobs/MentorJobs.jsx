import './MentorJobs.css';

export default function MentorJobs({ mentor }) {
    const token = localStorage.getItem('token');
    if (!token || !mentor) return;

    const mentorAssigned = mentor.acceptedJobs?.filter(job => job.status === 'in_progress');
    const mentorFinished = mentor.acceptedJobs?.filter(job => job.status === 'done');

    return (
        <div id='mentor-jobs'>
            <h2>Assigned Jobs: <span className='const-span'>{mentorAssigned?.length ?? 0}</span></h2>

            <h2>Finished Jobs: <span className='const-span'>{mentorFinished?.length ?? 0}</span></h2>

            {/* Note: you can make this functionality as a polish */}
            {/*{<button>Create Offer</button>}*/}
        </div>
    )
}