import { useState, useEffect, useRef } from 'react';

import './ChatBox.css';

import send from '../../assets/send.png';

export default function ChatBox({ messages, handleSend, isLoading }) {
    const [userMessage, setUserMessage] = useState(''); // user's prompt is stored here
    const bottomRef = useRef(null); // to scroll down to the bottom of the conversation

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]); // call the Ref with useEffect each time messages/isLoading changes

    const onSend = () => {
        const text = userMessage.trim(); // store user's message into a temp var
        if (!text || isLoading) return;

        setUserMessage('');
        handleSend(text);
    };

    return (
        <div className='chat-box'>
            <div className='chat-messages'>
                <div className='ai-message ai-message-first'>
                    Hi, i am Mentor Token's AI Assistant. How can i help you?
                </div>
                {messages.map((msg, index) => (
                    <div
                        key={index}
                        className={msg.from === 'user' ? 'user-message' : 'ai-message'}
                    >
                        {msg.text}
                    </div>
                ))}

                {isLoading && 
                    <div className='ai-message typing-indicator'>
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                }
                <div ref={bottomRef}/> {/* The ref points here, so the "bottom" is reached through this */}
            </div>

            <div className='chat-input-bar'>
                <input
                    value={userMessage}
                    placeholder='Enter your prompt: "What is the best job for my skills?"'
                    onChange={(e) => setUserMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && onSend()}
                />

                <button onClick={onSend} disabled={isLoading} aria-label='Send'>
                    <img src={send}/>
                </button>
            </div>
        </div>
    )
}