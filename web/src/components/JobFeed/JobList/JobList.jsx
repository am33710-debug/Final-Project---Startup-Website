import JobCard from '../JobCard/JobCard';

import './JobList.css';

export default function JobList({ visibleJobs, setSelectedJob, view, startupView }) {
    if (visibleJobs.length === 0)
        return <div className='no-jobs'>No jobs found</div>;

    return(
        <div className={`job-list ${view}`}>
            {visibleJobs.map(job => (
                <JobCard 
                key={job._id} 
                job={job} 
                setSelectedJob={setSelectedJob} 
                startupView={startupView}
                />
            ))}
        </div>
    )
}