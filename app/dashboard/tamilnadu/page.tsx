'use client';

import { useChat } from '@ai-sdk/react';
import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';

export default function Chat() {
  const { messages, input, handleInputChange, handleSubmit } = useChat({
    api: '/api/chat/tamilnadu',  // ← key part
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex flex-col items-center justify-between w-full h-screen bg-gray-100 dark:bg-zinc-900">
      <div className="flex-1 w-full max-w-2xl overflow-y-auto px-4 py-6 space-y-4 pb-30">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs p-4 rounded-2xl shadow-md ${
                message.role === 'user'
                  ? 'bg-blue-500 text-white rounded-br-none'
                  : 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-bl-none'
              }`}
            >
              {message.parts.map((part, i) => {
                switch (part.type) {
                  case 'text':
                    return (
                      <div key={`${message.id}-${i}`} className="prose prose-sm dark:prose-invert max-w-none">
                        <ReactMarkdown>{part.text}</ReactMarkdown>
                      </div>
                  );
                  case 'tool-invocation':
                    return (
                      <div key={`${message.id}-${i}`} className="italic text-gray-300 text-sm">
                        {/* 🤖 Calling tool: {part.toolInvocation.toolName} */}
                        please try again...
                      </div>
                    );
                  default:
                    return null;
                }
              })}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="fixed bottom-5 left-1/2 transform -translate-x-1/2 w-full max-w-[80vh] bg-white dark:bg-zinc-800 border-t border-zinc-300 dark:border-zinc-700 shadow-md px-4 py-4 rounded-xl"
        >
        <div className="flex gap-2 items-center">
            <input
            className="flex-1 px-4 py-3 rounded-full border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-blue-600 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm"
            value={input}
            placeholder="Type your message..."
            onChange={handleInputChange}
            autoComplete="off"
            />
            <button
            type="submit"
            className="px-4 py-2 rounded-full bg-blue-500 hover:bg-blue-600 text-white font-medium shadow-md transition"
            >
            Send
            </button>
        </div>
    </form>
    </div>
  );
}
