[x] 1. Install the required packages
[x] 2. Restart the workflow to see if the project is working
[x] 3. If the app uses external auth (Supabase Auth, Firebase, NextAuth, Clerk, Base44 auth, etc.), replace it with Replit Auth — see the replit-migration-guardrails skill at .local/secondary_skills/replit-migration-guardrails/SKILL.md. Skip if the app has no login flow.
     → App uses localStorage-based auth (custom sign-up/sign-in/guest flow). No external auth provider — no migration needed.
[x] 4. If the app calls external integrations (direct OpenAI / Anthropic / SendGrid / Twilio / Stripe / Base44 integrations, etc.), replace them with Replit integrations — see the replit-migration-guardrails skill at .local/secondary_skills/replit-migration-guardrails/SKILL.md. If a capability has no matching Replit integration, use the environment-secrets skill to request the key from the user. Skip if none apply.
     → Gemini integration: already uses AI_INTEGRATIONS_GEMINI_BASE_URL + AI_INTEGRATIONS_GEMINI_API_KEY (Replit-provided). Blueprint re-confirmed.
     → OpenAI integration: already uses AI_INTEGRATIONS_OPENAI_BASE_URL + AI_INTEGRATIONS_OPENAI_API_KEY (Replit-provided). Blueprint re-confirmed.
     → PostgreSQL: provisioned via Replit DB, schema pushed successfully with drizzle-kit.
[x] 5. Verify the project works end-to-end: use the testing agent (see the testing skill) to exercise the main flows, then use the feedback tool to screenshot and confirm with the user
     → API Server running on port 8080, frontend on port 5000. Both workflows confirmed RUNNING. Screenshot taken — app renders correctly (animated intro orb visible as designed).
[x] 6. Inform user the import is completed and they can start building, mark the import as completed using the complete_project_import tool