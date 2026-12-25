import { useState, useEffect } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

import './AIAssistant.css';

import ChatBox from '../../components/ChatBox/ChatBox';

export default function AIAssistant() {
    const [messages, setMessages] = useState(() => {
        try {
            const saved = localStorage.getItem('aiMessages');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    }); // array to keep all messages in the chat

    const [isLoading, setIsLoading] = useState(false);
    // error and aiResponse states are replaced with AI messages (messages array state)

    // UseEffect's role here:
    // Because the messages get deleted on page navigation, we keep them in local storage and delete them
    // alongside the token when we logout. We render them through the state as a "lazy" function
    // their removal is done through Sidebar's logout and the frontend Login handler so another user doesn't have them
    useEffect(() => {
        localStorage.setItem('aiMessages', JSON.stringify(messages)); 
    }, [messages])
    
    const token = localStorage.getItem('token'); // take token
    if (!token) return null; // check if exists
    
    const { role } = jwtDecode(token); // decode token and take values from it

    const endpoint = role === 'mentor' ? '/ai/chat/jobs' : '/ai/chat/mentors';

    const addMessage = (msg) => setMessages(prev => [...prev, msg]); // add a new message to the array

    const handleSend = async (input) => {
        addMessage({ from: 'user', text: input })
        setIsLoading(true);

        try {
            const res = await axios.post(endpoint, {
                prompt: input
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.data.success)
                addMessage({ from: 'ai', text: res.data.answer });
            else {
                console.log('chatWithAI failed:', res.data.error);
                addMessage({ from: 'ai', text: "Something went wrong, please try again later"});
            }
        } catch (err) {
            console.log('Request failed:', err.response?.status, err.response?.data || err.message);
            addMessage({ from: 'ai', text: 'Something went wrong, please try again later'})
        } finally {
            setIsLoading(false);
        }
    }

    return(
        <div id='ai-assistant'>
            <div className='headbar'>
                <h3 id='assignedJobs'>AI Assistant</h3>
            </div>

            <ChatBox 
                messages={messages}
                handleSend={handleSend}
                isLoading={isLoading}
            />
        </div>
    )
}