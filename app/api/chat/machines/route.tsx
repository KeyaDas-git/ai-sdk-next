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
        'You are a Schwing Stetter expert assistant. You must only answer Schwing Stetter-related questions. When a tool is used, always respond clearly using the tool result.',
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
        schwingInfo: tool({
        name: 'schwingInfo',
        description: 'Get info about Schwing Stetter SLM and SP machines (usage, maintenance, specs, issues)',
        parameters: z.object({
            query: z.string().describe('A query about SLM or SP machines'),
        }),
        execute: async ({ query }) => {
            const responses: Record<string, string> = {
            slm: `SLM (Self Loading Mixers) are used to automatically load, mix, and deliver concrete on site. Schwing Stetter SLMs are efficient for remote sites.
            Types of SLMs include:
            - SLM2200 (2.2 cu.m drum)
            - SLM2600 (2.6 cu.m drum)
            - SLM4000 (4.0 cu.m drum with high output)

            They differ in drum capacity, output per hour, and suitability for different terrain and site sizes.`,

            sp: `SP (Stationary Pumps) are ideal for high-rise and long-distance concrete pumping.
            Popular SP models:
            - SP1800: Output up to 70m³/hr
            - SP1400: Compact and suitable for medium projects
            - SP3000: Heavy-duty model for large infrastructure sites
            They vary by pressure, output rate, and compatibility with pipelines.`,

            maintenance: `Regular maintenance includes:
            - Checking hydraulic oil and filters
            - Cleaning the concrete drum (SLM) or delivery pipelines (SP)
            - Verifying control panel diagnostics
            - Checking tyre pressure (SLM) and greasing joints
            Maintenance must be logged daily by the operator and validated weekly by service engineers.`,

            troubleshooting: `Common issues:
            - Hydraulic failure due to low oil or leakage
            - Clogged concrete lines (SP)
            - Electrical control panel issues
            - Worn-out drum blades or mixer arms (SLM)
            Recommendation: Always consult the machine manual and contact Schwing’s certified service engineer.`,

            specs: `Specifications vary by model:
            - SLM4000: ~4 m³ drum, 12-14 mixes/hour
            - SLM2600: ~2.6 m³ drum, compact size for rural projects
            - SP1800: 70 m³/hr output, max concrete pressure 110 bar
            Check Schwing brochures or site manuals for more detailed specs.`,

            types: `Schwing Stetter machine types:
            - SLM Series: Self Loading Mixers (SLM2200, SLM2600, SLM4000)
            - SP Series: Stationary Pumps (SP1200, SP1400, SP1800, SP3000)
            - Also includes M1 Batching Plants, Transit Mixers, and Boom Placers.`,

            hierarchy: `Typical staff hierarchy at Schwing Stetter (project/machine deployment):
            - Operator (handles SLM/SP on site)
            - Site Supervisor (tracks productivity, safety)
            - Service Engineer (diagnostics, maintenance)
            - Plant Manager (coordinates multiple machines and personnel)
            - Regional Technical Manager (oversees service quality and planning)`,

            };

            const lower = query.toLowerCase();
            const match = Object.entries(responses).find(([key]) =>
            lower.includes(key)
            );

            return (
            match?.[1] ||
            `Sorry, I couldn't find Schwing-specific info for: "${query}". Try asking about "SLM", "SP", "maintenance", or "specs".`
            );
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
