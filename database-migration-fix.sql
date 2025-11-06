-- ============================================
-- IGRAJ APP - Database Migration Fix
-- ============================================
-- Ovaj fajl ispravlja sve konflikte u bazi
-- Pokreni ga u Supabase SQL Editor-u
-- ============================================

-- 1️⃣ FIKSIRANJE PROFILES TABELE
-- Problem: username je NOT NULL ali trigger postavlja NULL
-- Rešenje: Napraviti username nullable sa unique constraint

ALTER TABLE public.profiles 
  ALTER COLUMN username DROP NOT NULL;

-- Ako postoje NULL username-ovi, postavi default vrednost
UPDATE public.profiles 
SET username = 'user_' || substring(id::text, 1, 8)
WHERE username IS NULL;

-- Dodaj check constraint da username mora biti ili NULL ili minimum 3 karaktera
ALTER TABLE public.profiles 
  ADD CONSTRAINT username_length_check 
  CHECK (username IS NULL OR length(username) >= 3);

-- 2️⃣ KONSOLIDACIJA PARTICIPANTS TABELA
-- Problem: Postoje i 'participants' i 'event_participants' tabele
-- Rešenje: Koristimo samo 'event_participants' (frontend već koristi tu)

-- Prvo, migriraj sve podatke iz 'participants' u 'event_participants' (ako postoje)
INSERT INTO public.event_participants (event_id, user_id, joined_at)
SELECT DISTINCT 
  p.event_id, 
  p.user_id, 
  COALESCE(p.joined_at, now())
FROM public.participants p
WHERE NOT EXISTS (
  SELECT 1 FROM public.event_participants ep 
  WHERE ep.event_id = p.event_id AND ep.user_id = p.user_id
)
ON CONFLICT (event_id, user_id) DO NOTHING;

-- Sada obriši staru tabelu 'participants'
DROP TABLE IF EXISTS public.participants CASCADE;

-- 3️⃣ AŽURIRANJE CREATE_EVENT FUNKCIJE
-- Problem: Funkcija ima parametre koji više ne postoje (duration_mins, max_players)
-- Rešenje: Jednostavna verzija koja radi

CREATE OR REPLACE FUNCTION public.create_event(
  in_sport text,
  in_start_time timestamptz,
  in_needed_players integer,
  in_note text,
  in_lat double precision,
  in_lng double precision,
  in_place_id bigint DEFAULT NULL
)
RETURNS public.events
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_event public.events;
BEGIN
  INSERT INTO public.events (
    sport, 
    start_time, 
    needed_players, 
    note,
    creator_id, 
    location,
    place_id
  )
  VALUES (
    in_sport, 
    in_start_time, 
    in_needed_players, 
    in_note,
    auth.uid(), 
    ST_SetSRID(ST_MakePoint(in_lng, in_lat), 4326)::geography,
    in_place_id
  )
  RETURNING * INTO new_event;
  
  RETURN new_event;
END;
$$;

-- Grant execute na novu funkciju
GRANT EXECUTE ON FUNCTION public.create_event(
  text, timestamptz, integer, text, double precision, double precision, bigint
) TO authenticated;

-- 4️⃣ FIX HANDLE_NEW_USER TRIGGER
-- Problem: Postavlja NULL username što konfliktuje sa NOT NULL (sada je fixed)
-- Rešenje: Postavi email kao default username

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (
    id, 
    username, 
    full_name, 
    bio, 
    avatar_url,
    sports,
    home_city,
    created_at,
    updated_at
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)), -- email prefix kao username
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    '',
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', ''),
    '{}',
    '',
    now(),
    now()
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Rekreiraj trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW 
  EXECUTE FUNCTION public.handle_new_user();

-- 5️⃣ DODAJ INDEKSE ZA PERFORMANSE
CREATE INDEX IF NOT EXISTS idx_events_creator_id ON public.events(creator_id);
CREATE INDEX IF NOT EXISTS idx_events_sport ON public.events(sport);
CREATE INDEX IF NOT EXISTS idx_events_start_time ON public.events(start_time);
CREATE INDEX IF NOT EXISTS idx_events_is_cancelled ON public.events(is_cancelled);
CREATE INDEX IF NOT EXISTS idx_event_participants_user_id ON public.event_participants(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);

-- 6️⃣ AŽURIRAJ RLS POLICIES
-- Osiguraj da su sve policies postavljene pravilno

-- EVENT_PARTICIPANTS policies (ako ne postoje)
DO $$
BEGIN
  -- Allow read access to participants
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'event_participants' 
    AND policyname = 'event_participants_select_all'
  ) THEN
    CREATE POLICY event_participants_select_all 
      ON public.event_participants 
      FOR SELECT 
      USING (true);
  END IF;

  -- Allow insert for logged-in users
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'event_participants' 
    AND policyname = 'event_participants_insert_self'
  ) THEN
    CREATE POLICY event_participants_insert_self 
      ON public.event_participants 
      FOR INSERT 
      TO authenticated
      WITH CHECK (auth.uid() = user_id);
  END IF;

  -- Allow delete for own rows
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'event_participants' 
    AND policyname = 'event_participants_delete_self'
  ) THEN
    CREATE POLICY event_participants_delete_self 
      ON public.event_participants 
      FOR DELETE 
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END $$;

-- 7️⃣ UTILITY FUNKCIJE

-- Funkcija za dobijanje svih događaja kreirana od strane korisnika
CREATE OR REPLACE FUNCTION public.get_user_created_events(in_user_id uuid)
RETURNS SETOF public.events
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT * FROM public.events
  WHERE creator_id = in_user_id
  ORDER BY start_time DESC;
$$;

-- Funkcija za dobijanje svih događaja kojima se korisnik prijavio
CREATE OR REPLACE FUNCTION public.get_user_joined_events(in_user_id uuid)
RETURNS SETOF public.events
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT e.* FROM public.events e
  INNER JOIN public.event_participants ep ON ep.event_id = e.id
  WHERE ep.user_id = in_user_id
  ORDER BY e.start_time DESC;
$$;

-- Grant execute na utility funkcije
GRANT EXECUTE ON FUNCTION public.get_user_created_events(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_joined_events(uuid) TO authenticated;

-- ✅ MIGRATION ZAVRŠEN
-- Sada možeš koristiti:
-- - event_participants (jedina tabela za učesnike)
-- - profiles sa nullable username
-- - create_event funkciju sa ispravnim parametrima
-- - utility funkcije za "moje događaje"

