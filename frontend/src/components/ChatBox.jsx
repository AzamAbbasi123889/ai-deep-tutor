import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Bot } from 'lucide-react';
import Message from './Message';
import UploadPDF from './UploadPDF';
import InputBar from './InputBar';

export default function ChatBox() {
  const [messages, setMessages] = useState([
    { role: 'ai', text: "Hello! I am your completely functional React AI Tutor. Feel free to upload a PDF or ask me any questions directly to get started!" }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (userMessage) => {
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await axios.post('http://localhost:8000/ask', {
        question: userMessage
      });
      
      const aiResponse = response.data.answer || response.data.response || "No response received.";
      setMessages(prev => [...prev, { role: 'ai', text: aiResponse }]);
    } catch (error) {
      console.error("Error connecting to API:", error);
      setMessages(prev => [...prev, { 
        role: 'ai', 
        text: "**Error:** I could not reach my backend server. Please make sure the FastAPI server is running on `http://localhost:8000`." 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#0f172a] text-gray-100 font-sans">
      <UploadPDF setMessages={setMessages} />
      
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto flex flex-col pt-4 pb-40">
          {messages.map((msg, index) => (
            <Message key={index} role={msg.role} text={msg.text} />
          ))}
          
          {isLoading && (
            <div className="flex gap-4 p-4 md:px-6 md:py-6 bg-transparent">
               <div className="flex w-8 h-8 shrink-0 items-center justify-center rounded-sm text-white bg-emerald-600 p-1.5 mt-1">
                 <Bot size={20} />
               </div>
               <div className="flex items-center text-gray-400 text-sm italic">
                  Thinking...
               </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <InputBar onSendMessage={handleSendMessage} isLoading={isLoading} />
    </div>
  );
}
