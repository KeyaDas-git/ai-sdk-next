import { openai } from '@ai-sdk/openai';
import { streamText, tool, TextStreamObserver } from 'ai';
import { z } from 'zod';

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages: userMessages } = await req.json();

  const messages = [
    {
      role: 'system',
      content:
        'You are a Tamil Nadu expert assistant. You must only answer Tamil Nadu-related questions. When a tool is used, always respond clearly using the tool result.',
    },
    ...userMessages,
  ];

  let textReceived = false;

  const observer: TextStreamObserver = {
    onTextDelta() {
      textReceived = true;
    },
  };

  const stream = await streamText({
    model: openai('gpt-4o'),
    messages,
    tools: {
      tamilNaduInfo: tool({
        name: 'tamilNaduInfo',
        description: 'Get information about Tamil Nadu (history, culture, cinema, leaders, food, capital, etc.)',
        parameters: z.object({
          query: z.string().describe('The user query about Tamil Nadu'),
        }),
        execute: async ({ query }) => {
          const responses: Record<string, string> = {
            cinema: 'Tamil Nadu has a rich cinema culture. The superstar of Tamil cinema is Rajinikanth.',
            food: 'Popular Tamil dishes include dosa, sambar, idli, and pongal.',
            leader: 'C. N. Annadurai and M. G. Ramachandran are notable political leaders from Tamil Nadu.',
            capital: 'The capital of Tamil Nadu is Chennai.',
            history: 'Tamil Nadu has a long and rich history dating back to ancient times.',
            culture: 'Tamil Nadu is known for its classical arts, music, and dance forms like Bharatanatyam.',
          };

          const lower = query.toLowerCase();
          const match = Object.entries(responses).find(([key]) => lower.includes(key));

          return match?.[1] || `Sorry, I couldn't find Tamil Nadu-specific info for: "${query}"`;
        },
      }),
      weather: tool({
        description: 'Get the weather in a location (fahrenheit)',
        parameters: z.object({
          location: z.string().describe('The location to get the weather for'),
        }),
        execute: async ({ location }) => {
          const temperature = Math.round(Math.random() * (90 - 32) + 32);
          return {
            location,
            temperature,
          };
        },
      }),
    },
    observers: [observer], 
  });

  // Fallback in case tool runs but no text was returned
  setTimeout(() => {
    if (!textReceived && Array.isArray(stream.toolInvocations) && stream.toolInvocations.length > 0) {
      const toolResult = stream.toolInvocations[0].result;
      const fallback =
        typeof toolResult === 'string'
          ? toolResult
          : JSON.stringify(toolResult, null, 2);

      stream.append({
        role: 'assistant',
        content: fallback,
      });
    }
  }, 1000);

  return stream.toDataStreamResponse();
}
