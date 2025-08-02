// custom prompt for business model queries
import { openai } from '@ai-sdk/openai';
import { streamText, tool } from 'ai';
import { z } from 'zod';

export const maxDuration = 30;

const menuTool = tool({
  name: 'menuFetcher',
  description: 'Get menu of a Zomato restaurant by name',
  parameters: z.object({
    restaurant: z.string().describe('Name of the restaurant'),
  }),
  execute: async ({ restaurant }) => {
    const menus: Record<string, string[]> = {
      'burger king': ['Whopper', 'Veggie Burger', 'Fries'],
      'dominos': ['Farmhouse Pizza', 'Peppy Paneer', 'Garlic Bread'],
    };

    const lower = restaurant.toLowerCase();
    const found = Object.entries(menus).find(([key]) => lower.includes(key));

    return found
      ? `Menu at ${found[0]}: ${found[1].join(', ')}`
      : `No menu found for ${restaurant}`;
  },
});

export async function POST(req: Request) {
  const { messages: userMessages } = await req.json();

  const messages = [
    {
      role: 'system',
      content: `You are a Zomato assistant. You help with food orders, menus, restaurants, and delivery queries. If a tool is invoked, explain the result to the user clearly.`,
    },
    ...userMessages,
  ];

  const result = await streamText({
    model: openai('gpt-4o'),
    messages,
    tools: {
      menu: menuTool,
    },
  });

  return result.toDataStreamResponse();
}
