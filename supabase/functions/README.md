# Supabase Edge Functions Configuration

This directory contains Supabase Edge Functions for the application.

## Functions

### `analyze`
Analyzes websites using OpenAI and stores results in the database.

## Deployment

To deploy the Edge Functions:

1. Install Supabase CLI:
   ```bash
   brew install supabase/tap/supabase
   ```

2. Login to Supabase:
   ```bash
   supabase login
   ```

3. Link your project:
   ```bash
   supabase link --project-ref wymhhbppghotuvhaywka
   ```

4. Set the OpenAI API key as a secret:
   ```bash
   supabase secrets set OPENAI_API_KEY=your_openai_key_here
   ```

5. Deploy the function:
   ```bash
   supabase functions deploy analyze
   ```

## Local Development

To test locally:

```bash
supabase functions serve analyze --env-file .env.local
```
