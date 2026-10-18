import './JobCard.css';

export default function JobCard({ job, setSelectedJob, startupView }) {
    const company = job.companyId;

    return(
        <div className='feed-card'>
            <div className='feed-card-header'>
                <img className='feed-card-logo' src={company?.logo} alt=''/>
                <span className='feed-card-company'>{company?.startupName}</span>
            </div>

            <h3 className='feed-card-title'>{job.title}</h3>
            <p className='feed-card-desc'>{job.description}</p>

            {startupView ? (
                <div className='feed-card-footer'>
                    <button className='view-btn' onClick={() => setSelectedJob?.(job)}>
                        View More
                    </button>
                </div>
            ) : (
                <button className='apply-btn' onClick={() => setSelectedJob(job)}>
                    Apply
                </button>
            )}
        </div>
    )
}