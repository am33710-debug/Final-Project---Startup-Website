import { useState, useEffect } from 'react';
import axios from 'axios';

import './PendingJobs.css';

export default function PendingJobs({ profileId }) {
    const [offers, setOffers] = useState(null);
    const [error, setError] = useState(false);

    // A note:
    // Due to this being a beginner-level project
    // When a new job is sent to the mentor, the page needs manual refresh
    // so it appears in the pending jobs section
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token || !profileId) return;

        axios.get(`/mentors/offers/${profileId}`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => setOffers(res.data))
            .catch(err => {
                console.log("Error fetching offers:", err);
                setError(true);
            });
    }, [profileId]);

    if (error) return <div id='offered-jobs-message'>Couldn't load job offers</div>;
    if (!offers) return <div id='offered-jobs-message'>Loading...</div>;

    // Function for the Accept/Reject Job Offer buttons
    const respondToOffer = async (offerId, action) => {
        const token = localStorage.getItem('token');
        try {
            await axios.patch(`/applications/${offerId}/${action}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Remove that existing job from the list after accepting/rejecting
            setOffers(prev => prev.filter(offer => offer._id !== offerId));
        } catch (err) {
            console.log(`Error trying to ${action} offer:`, err)
        }
    }

    return(
        <div className='pending-jobs'>
            <h2 id='assignedJobs'>Pending Jobs</h2>
            <p>Jobs offered to you by a startup</p>

            {offers.length > 0 ? offers.map(offer => (
                <div id='applications-list'> {/* Reused from ApplicationsSent (the CSS) */}
                    <div className='offer-card' key={offer._id}>
                        <span className='offer-title'>{offer.jobId?.title}</span>

                        <div className='offer-buttons'>
                            <button className='accept-btn' onClick={() => respondToOffer(offer._id, 'accept')}>
                                Accept
                            </button>

                            <button className='reject-btn' onClick={() => respondToOffer(offer._id, 'reject')}>
                                Reject
                            </button>
                        </div>
                    </div>
                </div>
            )) : <p className='no-jobs'>No pending jobs yet</p>}
        </div>
    )
}