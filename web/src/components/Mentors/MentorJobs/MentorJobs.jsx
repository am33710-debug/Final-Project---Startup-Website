import { useState } from 'react';
import axios from 'axios';

import './MentorJobs.css';

import OfferJobModal from '../OfferJobModal/OfferJobModal';

export default function MentorJobs({ mentor }) {
    const [offerJob, setOfferJob] = useState(false);

    const token = localStorage.getItem('token');
    if (!token || !mentor) return null;

    const offerJobToMentor = async (jobId) => {
        try {
            await axios.post(`/applications/${mentor?._id}/offer`, 
                { jobId }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setOfferJob(false);
        } catch (err) {
            console.log("Error offering job:", err.response?.data?.message);
        }
    }

    const mentorAssigned = mentor.acceptedJobs?.filter(job => job.status === 'in_progress');
    const mentorFinished = mentor.acceptedJobs?.filter(job => job.status === 'done');

    return (
        <div id='mentor-jobs'>
            <h2>Assigned Jobs: <span className='const-span'>{mentorAssigned?.length ?? 0}</span></h2>

            <h2>Finished Jobs: <span className='const-span'>{mentorFinished?.length ?? 0}</span></h2>

            <button className='offer-job-btn btn-slide' onClick={() => setOfferJob(true)}>Offer Job</button>

            {offerJob && (
                <OfferJobModal
                    offerJobToMentor={offerJobToMentor}
                    token={token}
                    onClose={() => setOfferJob(false)}
                />
            )}
        </div>
    )
}