import './Contact.css';

export default function Contact() {
    return (
        <div>
            <div id='lets-talk'>
                <h1>Let's Talk!</h1>
                <p>
                    We're thrilled to connect with you! Whether you have a question, need assistance or want to discuss a project, we're <br/>
                    here to listen and help. At Mentor Token, we believe in the power of collaboration!
                </p>
                <p><strong>Let's create something amazing together!</strong></p>

                <input
                    placeholder="Full Name"
                />

                <input
                    placeholder="Email address"
                /><br/>

                <textarea id='your-message' rows='5' cols='100' placeholder='Your message'/>

                <button type='button' id='send-message' className='btn-slide'>SEND MESSAGE</button>
            </div>
        </div>
    )
}