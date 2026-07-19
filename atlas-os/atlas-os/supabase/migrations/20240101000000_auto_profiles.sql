-- ============================================================================
-- Auto-Provisioning Trigger — Atlas OS
-- ============================================================================
-- When a new user signs up (INSERT on auth.users), automatically:
--   1. Create a profile in public.profiles
--   2. Create a personal workspace in public.workspaces
--   3. Add the user as the workspace owner in public.workspace_members
--
-- This runs server-side in PostgreSQL with SECURITY DEFINER,
-- meaning it has the privileges of the function creator (superuser/owner).
-- No client-side code is involved — the user never needs to know.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  ws_id UUID;
  ws_slug TEXT;
  display_name TEXT;
BEGIN
  -- Extract display name from user metadata, fallback to email prefix
  display_name := COALESCE(
    NEW.raw_user_meta_data->>'display_name',
    NEW.raw_user_meta_data->>'full_name',
    SPLIT_PART(NEW.email, '@', 1),
    'User'
  );

  -- Create profile
  INSERT INTO public.profiles (id, display_name, avatar_url, timezone)
  VALUES (
    NEW.id,
    display_name,
    NEW.raw_user_meta_data->>'avatar_url',
    NEW.raw_user_meta_data->>'timezone'
  );

  -- Generate a unique slug for the personal workspace
  ws_slug := LOWER(REGEXP_REPLACE(display_name, '[^a-zA-Z0-9]', '-', 'g')) || '-' || SUBSTR(NEW.id::TEXT, 1, 8);

  -- Create personal workspace
  INSERT INTO public.workspaces (id, name, slug, description)
  VALUES (
    gen_random_uuid(),
    display_name || '''s Workspace',
    ws_slug,
    'Personal workspace for ' || display_name
  )
  RETURNING id INTO ws_id;

  -- Add user as workspace owner
  INSERT INTO public.workspace_members (workspace_id, user_id, role, invited_by)
  VALUES (ws_id, NEW.id, 'owner', NEW.id);

  RETURN NEW;
END;
$$;

-- Attach the trigger to auth.users
-- Runs AFTER INSERT on every new user signup (including OAuth)
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

COMMENT ON FUNCTION public.handle_new_user IS 'Auto-provisions profile, workspace, and ownership on user signup';
COMMENT ON TRIGGER on_auth_user_created ON auth.users IS 'Fires after user creation to bootstrap Atlas OS resources';
