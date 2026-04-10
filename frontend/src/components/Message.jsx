import React from 'react';
import { clsx } from 'clsx';
import { Bot, User } from 'lucide-react';

export default function Message({ role, text }) {
  const isAi = role === 'ai';

  return (
    <div
      className={clsx(
        "flex w-full gap-4 p-4 md:px-6 md:py-6",
        isAi ? "bg-gray-800" : "bg-transparent"
      )}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm text-white mt-1">
        {isAi ? (
          <div className="bg-emerald-600 p-1.5 rounded-sm">
            <Bot size={20} />
          </div>
        ) : (
          <div className="bg-blue-600 p-1.5 rounded-sm">
            <User size={20} />
          </div>
        )}
      </div>
      
      <div className="flex-1 space-y-2 overflow-hidden prose prose-invert prose-p:leading-relaxed max-w-full">
        <div className="text-gray-100 whitespace-pre-wrap leading-relaxed">
          {text}
        </div>
      </div>
    </div>
  );
}
