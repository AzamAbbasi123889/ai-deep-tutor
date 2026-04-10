import React, { useState } from 'react';
import { Send, Loader2 } from 'lucide-react';

export default function InputBar({ onSendMessage, isLoading }) {
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-[#0f172a] via-[#0f172a] bg-opacity-90 pt-6 pb-6 px-4">
      <div className="max-w-3xl mx-auto relative flex items-center shadow-lg">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          placeholder="Message AI Tutor..."
          className="w-full resize-none rounded-2xl bg-gray-700 border border-gray-600 px-4 py-3.5 pr-12 text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 min-h-[52px] max-h-[200px]"
          rows={1}
        />
        <button
          onClick={handleSend}
          disabled={isLoading || !input.trim()}
          className="absolute right-3 bottom-2.5 p-2 rounded-xl text-white bg-blue-600 hover:bg-blue-500 disabled:bg-transparent disabled:text-gray-500  transition-all"
        >
          {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
        </button>
      </div>
      <div className="text-center text-xs text-gray-500 mt-2">
        AI Tutor can make mistakes. Consider verifying important information.
      </div>
    </div>
  );
}
