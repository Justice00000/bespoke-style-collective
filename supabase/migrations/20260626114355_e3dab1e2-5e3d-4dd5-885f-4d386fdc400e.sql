-- Explicitly deny anonymous access to user_roles to make intent clear
REVOKE ALL ON public.user_roles FROM anon;

CREATE POLICY "Deny anonymous access to user_roles"
ON public.user_roles
AS RESTRICTIVE
FOR ALL
TO anon
USING (false)
WITH CHECK (false);