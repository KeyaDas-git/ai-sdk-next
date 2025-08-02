'use client';
import { useChat } from '@ai-sdk/react';
import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';

export default function Chat() {
  const { messages, input, handleInputChange, handleSubmit } = useChat({
    api: '/api/chat/openai',
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex flex-col items-center w-full h-screen bg-gray-100 dark:bg-zinc-900">
      {/* Message Area */}
      <div className="flex-1 w-full max-w-2xl overflow-y-auto py-6 px-4 space-y-4 pb-32">
         {messages.map((m) => (
          <div
            key={m.id}
            className={`px-4 py-2 rounded-lg ${
              m.role === 'user'
                ? 'bg-orange-100 text-right self-end'
                : 'bg-green-100 text-left self-start'
            }`}
          >
            {m.parts.map((part, i) => (
              <div key={i}>{part.type === 'text' ? part.text : null}</div>
            ))}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="fixed bottom-0 w-full max-w-2xl px-4 bg-white dark:bg-zinc-800 border-t border-zinc-300 dark:border-zinc-700 shadow-md py-4"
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
