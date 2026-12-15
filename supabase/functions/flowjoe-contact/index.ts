import {createContactHandler} from "./handler.mjs";
Deno.serve(
  createContactHandler({
    accountId: Deno.env.get("FLOWJOE_EMAIL_CLOUDFLARE_ACCOUNT"),
    token: Deno.env.get("FLOWJOE_EMAIL_CLOUDFLARE_TOKEN"),
    turnstileSecret: Deno.env.get("FLOWJOE_CONTACT_TURNSTILE_SECRET"),
    databaseUrl: Deno.env.get("SUPABASE_URL"),
    databaseKey: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
  })
);
