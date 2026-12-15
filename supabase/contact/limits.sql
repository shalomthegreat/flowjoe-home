-- Sending limits for the website contact form (owner decision 2026-12-15): 5 messages an hour per visitor and 10 in any
-- 24 hours across the whole site, so a flood can never use up the email service that also sends sign-in codes.
-- Holds only a keyed hash of the visitor's internet address and a time. Rows are removed after 24 hours by the next message.
BEGIN;
CREATE SCHEMA flowjoe_site;
REVOKE ALL ON SCHEMA flowjoe_site FROM PUBLIC;
CREATE TABLE flowjoe_site.contact_sends (
  visitor text NOT NULL CHECK (visitor ~ '^[a-f0-9]{64}$'),
  sent_at timestamptz NOT NULL DEFAULT pg_catalog.clock_timestamp()
);
ALTER TABLE flowjoe_site.contact_sends ENABLE ROW LEVEL SECURITY;

-- Takes one sending slot. False means a limit is reached. The lock makes simultaneous messages count one after another.
CREATE FUNCTION public.fj_contact_v1_take(p_visitor text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $f$
BEGIN
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('flowjoe_site.contact_sends'));
  DELETE FROM flowjoe_site.contact_sends WHERE sent_at < pg_catalog.clock_timestamp() - interval '24 hours';
  IF (SELECT count(*) FROM flowjoe_site.contact_sends) >= 10
    OR (SELECT count(*) FROM flowjoe_site.contact_sends WHERE visitor = p_visitor AND sent_at > pg_catalog.clock_timestamp() - interval '1 hour') >= 5 THEN
    RETURN false;
  END IF;
  INSERT INTO flowjoe_site.contact_sends(visitor) VALUES (p_visitor);
  RETURN true;
END $f$;
REVOKE ALL ON FUNCTION public.fj_contact_v1_take(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fj_contact_v1_take(text) TO service_role;
NOTIFY pgrst, 'reload schema';
COMMIT;
