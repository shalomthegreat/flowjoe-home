import {createContactHandler} from "./handler.mjs";
Deno.serve(createContactHandler({accountId: Deno.env.get("FLOWJOE_EMAIL_CLOUDFLARE_ACCOUNT"), token: Deno.env.get("FLOWJOE_EMAIL_CLOUDFLARE_TOKEN")}));
