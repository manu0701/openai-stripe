import OpenAI from 'openai';
import { NextResponse } from 'next/server';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

interface OpenAIErrorResponse {
    status: number;
    data: {
        error: {
            message: string;
            type: string;
            param: string | null;
            code: string | null;
        };
    };
}

function isOpenAIError(error: unknown): error is { response: OpenAIErrorResponse } & Error {
    return (
        error instanceof Error &&
        'response' in error &&
        typeof (error as any).response === 'object' && // eslint-disable-line @typescript-eslint/no-explicit-any
        (error as any).response !== null && // eslint-disable-line @typescript-eslint/no-explicit-any
        'status' in (error as any).response && // eslint-disable-line @typescript-eslint/no-explicit-any
        'data' in (error as any).response && // eslint-disable-line @typescript-eslint/no-explicit-any
        'error' in ((error as any).response as any).data // eslint-disable-line @typescript-eslint/no-explicit-any
    );
}

export async function POST(req: Request) {
    if (!process.env.OPENAI_API_KEY) {
        return NextResponse.json(
            { error: 'OpenAI API key not configured' },
            { status: 500 }
        );
    }

    try {
        const { prompt } = await req.json();

        if (!prompt) {
            return NextResponse.json(
                { error: 'Prompt is required' },
                { status: 400 }
            );
        }

        const completion = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [{ role: 'user', content: prompt }],
        });

        return NextResponse.json({ result: completion.choices[0].message.content });
    } catch (error: unknown) {
        if (isOpenAIError(error)) {
            console.error(error.response.status, error.response.data.error);
            return NextResponse.json(
                { error: error.response.data.error },
                { status: error.response.status }
            );
        } else if (error instanceof Error) {
            console.error(`Error with OpenAI API request: ${error.message}`);
            return NextResponse.json(
                { error: 'An error occurred during your request.' },
                { status: 500 }
            );
        } else {
            console.error('An unknown error occurred:', error);
            return NextResponse.json(
                { error: 'An unknown error occurred during your request.' },
                { status: 500 }
            );
        }
    }
}
