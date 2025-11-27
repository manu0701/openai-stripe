import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { DOMParser } from 'https://deno.land/x/deno_dom@v0.1.38/deno-dom-wasm.ts'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    // Handle CORS preflight requests
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        // Get OpenAI API key from environment
        const openaiApiKey = Deno.env.get('OPENAI_API_KEY')
        if (!openaiApiKey) {
            throw new Error('OPENAI_API_KEY not configured')
        }

        // Initialize Supabase client
        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        // Get user from auth header
        const authHeader = req.headers.get('Authorization')!
        const token = authHeader.replace('Bearer ', '')
        const { data: { user }, error: userError } = await supabaseClient.auth.getUser(token)

        if (userError || !user) {
            return new Response(
                JSON.stringify({ error: 'Unauthorized' }),
                { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Parse request body
        const { url } = await req.json()
        if (!url) {
            return new Response(
                JSON.stringify({ error: 'Missing URL' }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Check credit balance
        const { data: profile, error: profileError } = await supabaseClient
            .from('profiles')
            .select('credits')
            .eq('id', user.id)
            .single()

        if (profileError || !profile || (profile.credits || 0) < 1) {
            return new Response(
                JSON.stringify({ error: 'Insufficient credits' }),
                { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
        }

        // Normalize URL
        let normalizedUrl = url.trim()
        if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
            normalizedUrl = 'https://' + normalizedUrl
        }

        // Fetch website HTML
        const response = await fetch(normalizedUrl)
        const html = await response.text()

        // Parse HTML using DOMParser
        const doc = new DOMParser().parseFromString(html, 'text/html')
        if (!doc) {
            throw new Error('Failed to parse HTML')
        }

        // Extract content
        const title = doc.querySelector('title')?.textContent || ''
        const description = doc.querySelector('meta[name="description"]')?.getAttribute('content') || ''
        const h1Elements = doc.querySelectorAll('h1')
        const h1 = Array.from(h1Elements).map(el => el.textContent).join('; ')
        const bodyText = doc.querySelector('body')?.textContent?.replace(/\s+/g, ' ').substring(0, 5000) || ''

        const siteData = {
            url: normalizedUrl,
            title,
            description,
            h1,
            sampleText: bodyText
        }

        // Call OpenAI API
        const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${openaiApiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'gpt-4o',
                messages: [
                    {
                        role: 'system',
                        content: `You are a Pre-Launch Website Analyzer. Analyze the provided website content and provide a comprehensive report categorized into 4 key areas: Accessibility, SEO, Content, and Security.

For each category, provide a score (0-100) and a list of specific findings (issues or strengths).

Return the response in the following JSON format:
{
  "summary": "string",
  "categories": {
    "accessibility": {
      "score": number,
      "findings": ["string"]
    },
    "seo": {
      "score": number,
      "findings": ["string"]
    },
    "content": {
      "score": number,
      "findings": ["string"]
    },
    "security": {
      "score": number,
      "findings": ["string"]
    }
  }
}`
                    },
                    {
                        role: 'user',
                        content: JSON.stringify(siteData)
                    }
                ],
                response_format: { type: "json_object" }
            })
        })

        const openaiData = await openaiResponse.json()
        const analysisResult = JSON.parse(openaiData.choices[0].message.content || '{}')

        // Save report to database
        const { data: report, error: reportError } = await supabaseClient
            .from('reports')
            .insert({
                user_id: user.id,
                url: normalizedUrl,
                content: analysisResult
            })
            .select()
            .single()

        if (reportError) {
            throw new Error('Failed to save report: ' + reportError.message)
        }

        // Decrement credits
        await supabaseClient.rpc('decrement_credits', { user_id: user.id })

        return new Response(
            JSON.stringify({ report }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )

    } catch (error) {
        console.error('Analysis error:', error)
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
})
