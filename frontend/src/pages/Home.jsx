import React from 'react';
import ChatBox from '../components/ChatBox';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0f172a] font-sans selection:bg-blue-500/30">
      <main className="w-full h-full">
        <ChatBox />
      </main>
    </div>
  );
}
