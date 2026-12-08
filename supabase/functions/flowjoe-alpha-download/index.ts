import {createAlphaDownloadHandler} from "./handler.mjs";
const origin = Deno.env.get("SUPABASE_URL");
const key = Deno.env.get("SUPABASE_ANON_KEY");
const redeem = origin && key ? async (digest: string) => {
  const response = await fetch(new URL("/rest/v1/rpc/fj_alpha_v1_redeem", origin), {
    method:"POST", headers:{apikey:key, "Content-Type":"application/json"},
    body:JSON.stringify({p_digest:digest}), redirect:"error", signal:AbortSignal.timeout(5000)
  });
  if (!response.ok) throw Error("Alpha code service unavailable");
  return response.json();
} : undefined;
Deno.serve(createAlphaDownloadHandler({redeem}));
