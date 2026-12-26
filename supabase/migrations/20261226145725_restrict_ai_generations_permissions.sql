-- Remove existing privileges from public-facing roles.
REVOKE ALL ON TABLE public.ai_generations
FROM
  PUBLIC,
  anon,
  authenticated;

-- Authenticated users can only read.
GRANT
SELECT
  ON TABLE public.ai_generations TO authenticated;

-- Backend can perform CRUD operations.
GRANT
SELECT
,
  INSERT,
UPDATE,
DELETE ON TABLE public.ai_generations TO service_role;
