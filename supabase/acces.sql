-- Les Jeux : salles, admins et autorisations des canaux temps réel privés.
-- À exécuter une fois dans l'éditeur SQL du projet Supabase « jeux-du-massif ».
-- Prérequis côté tableau de bord : Realtime > Settings > « Allow public access » désactivé,
-- et Authentication > Sign In / Providers > « Allow anonymous sign-ins » activé.

-- 1. Admins (seul le propriétaire du projet y ajoute des lignes, en SQL)
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;
-- Aucune politique : personne ne lit ni n'écrit cette table depuis le navigateur.

create or replace function public.est_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke all on function public.est_admin() from public;
grant execute on function public.est_admin() to anon, authenticated;

-- 2. Salles de jeu
create table if not exists public.salles (
  code text primary key check (code ~ '^[A-Z0-9]{4,8}$'),
  nom text not null check (char_length(nom) between 1 and 40),
  theme text not null default 'massif' check (theme in ('massif', 'classique')),
  statut text not null default 'ouverte' check (statut in ('ouverte', 'en_cours', 'terminee', 'fermee')),
  mj_mode text not null default 'admin' check (mj_mode in ('admin', 'joueur', 'auto')),
  mj_uid uuid,
  nb_joueurs int not null default 0,
  cree_le timestamptz not null default now(),
  maj_le timestamptz not null default now()
);
alter table public.salles enable row level security;

drop policy if exists "salles en ligne visibles" on public.salles;
create policy "salles en ligne visibles" on public.salles
  for select to anon, authenticated
  using (statut in ('ouverte', 'en_cours') or (select public.est_admin()));

drop policy if exists "admin cree les salles" on public.salles;
create policy "admin cree les salles" on public.salles
  for insert to authenticated
  with check ((select public.est_admin()));

drop policy if exists "admin modifie les salles" on public.salles;
create policy "admin modifie les salles" on public.salles
  for update to authenticated
  using ((select public.est_admin()))
  with check ((select public.est_admin()));

drop policy if exists "admin supprime les salles" on public.salles;
create policy "admin supprime les salles" on public.salles
  for delete to authenticated
  using ((select public.est_admin()));

grant select on public.salles to anon, authenticated;
grant insert, update, delete on public.salles to authenticated;

-- 3. Canaux temps réel privés. Sujets utilisés :
--   jeux:CODE:diffusion  l'arène (admin) publie l'état public ; les joueurs lisent
--   jeux:CODE:entree     les joueurs demandent à entrer (salle ouverte seulement)
--   jeux:CODE:p:UID      canal privé d'un joueur, avec l'arène (positions, scène, actions)
--   jeux:CODE:mj         pupitre du maître du jeu (admin, ou joueur nommé MJ)
drop policy if exists "jeux : lire" on realtime.messages;
create policy "jeux : lire" on realtime.messages
  for select to authenticated
  using (
    realtime.messages.extension = 'broadcast'
    and (
      (select public.est_admin())
      or (
        -- rejoindre un canal exige un droit de lecture, même pour seulement y écrire
        (select realtime.topic()) like 'jeux:%:entree'
        and exists (select 1 from public.salles s
                    where s.code = split_part((select realtime.topic()), ':', 2) and s.statut = 'ouverte')
      )
      or (
        (select realtime.topic()) like 'jeux:%:diffusion'
        and exists (select 1 from public.salles s
                    where s.code = split_part((select realtime.topic()), ':', 2) and s.statut <> 'fermee')
      )
      or (select realtime.topic()) = 'jeux:' || split_part((select realtime.topic()), ':', 2) || ':p:' || (select auth.uid())::text
      or (
        (select realtime.topic()) like 'jeux:%:mj'
        and exists (select 1 from public.salles s
                    where s.code = split_part((select realtime.topic()), ':', 2)
                      and s.mj_mode = 'joueur' and s.mj_uid = (select auth.uid()))
      )
    )
  );

drop policy if exists "jeux : envoyer" on realtime.messages;
create policy "jeux : envoyer" on realtime.messages
  for insert to authenticated
  with check (
    realtime.messages.extension = 'broadcast'
    and (
      (select public.est_admin())
      or (
        (select realtime.topic()) like 'jeux:%:entree'
        and exists (select 1 from public.salles s
                    where s.code = split_part((select realtime.topic()), ':', 2) and s.statut = 'ouverte')
      )
      or (select realtime.topic()) = 'jeux:' || split_part((select realtime.topic()), ':', 2) || ':p:' || (select auth.uid())::text
      or (
        (select realtime.topic()) like 'jeux:%:mj'
        and exists (select 1 from public.salles s
                    where s.code = split_part((select realtime.topic()), ':', 2)
                      and s.mj_mode = 'joueur' and s.mj_uid = (select auth.uid()))
      )
    )
  );

-- 4. Après la création du compte admin (inscription depuis la page Admin), le rendre admin :
-- insert into public.admins (user_id) select id from auth.users where email = 'TON_EMAIL';
