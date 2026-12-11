-- Courriels de la vie familiale (10 décembre 2026) : adresse personnelle moi-…@levestibule.ai et actions à confirmer.
-- Ce qui arrive à l'adresse personnelle n'est visible que par la personne; le coparent ne voit que ce qu'elle choisit de partager.
-- Le texte des courriels n'est jamais conservé : seulement l'action proposée, effacée dès qu'on la règle, sinon après 30 jours.

-- 1. L'adresse personnelle (code secret). Écrite seulement par mon_adresse() et par le serveur.
create table if not exists public.adresses_privees (
  user_id            uuid primary key,
  code               text not null unique check (code ~ '^[a-f0-9]{12}$'),
  confirmation_gmail text,
  dernier            timestamptz,
  cree               timestamptz not null default now()
);

-- 2. Les actions proposées par Charlotte
create table if not exists public.propositions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null,
  foyer_id     uuid not null references public.foyers(id) on delete cascade,
  action       text not null check (action in ('calendrier', 'achat', 'rappel', 'lien', 'repondre', 'attention')),
  categorie    text not null default 'autre',
  titre        text not null check (length(titre) between 1 and 160),
  jour         date,
  heure        time,
  enfant       text not null default '',
  lien         text check (lien is null or (lien ~ '^https://' and length(lien) <= 1500)),
  lien_domaine text,
  reponse      text check (reponse is null or length(reponse) <= 500),
  repondre_a   text,
  expediteur   text not null default '',            -- domaine seulement
  statut       text not null default 'proposee' check (statut in ('proposee', 'gardee')),
  cree         timestamptz not null default now()
);
create unique index if not exists propositions_sans_double on public.propositions(user_id, action, lower(titre), coalesce(jour, 'epoch'::date));

-- 3. Plafond : combien de courriels l'IA a lus, par foyer et par jour
create table if not exists public.lectures (
  foyer_id uuid not null references public.foyers(id) on delete cascade,
  jour     date not null default current_date,
  n        int  not null default 0,
  primary key (foyer_id, jour)
);

alter table public.adresses_privees enable row level security;
alter table public.propositions enable row level security;
alter table public.lectures enable row level security;
revoke all on public.adresses_privees, public.propositions, public.lectures from anon, authenticated;
grant select on public.adresses_privees to authenticated;
grant select, delete on public.propositions to authenticated;
grant update (statut, lien, lien_domaine, reponse, repondre_a, expediteur) on public.propositions to authenticated;
drop policy if exists a_soi on public.adresses_privees;
create policy a_soi on public.adresses_privees for select to authenticated using (user_id = auth.uid());
drop policy if exists a_soi_lecture on public.propositions;
create policy a_soi_lecture on public.propositions for select to authenticated using (user_id = auth.uid());
drop policy if exists a_soi_maj on public.propositions;
create policy a_soi_maj on public.propositions for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists a_soi_efface on public.propositions;
create policy a_soi_efface on public.propositions for delete to authenticated using (user_id = auth.uid());

-- Son adresse personnelle, créée au premier appel
create or replace function public.mon_adresse()
returns text language plpgsql security definer set search_path = '' as $$
declare c text;
begin
  if auth.uid() is null or private.mon_foyer() is null then raise exception 'non_membre' using errcode = '42501'; end if;
  insert into public.adresses_privees (user_id, code) values (auth.uid(), substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))
  on conflict (user_id) do nothing;
  select a.code into c from public.adresses_privees a where a.user_id = auth.uid();
  return c;
end $$;
revoke all on function public.mon_adresse() from public, anon;
grant execute on function public.mon_adresse() to authenticated;

-- Régler une proposition, d'un seul coup (droits de la personne : ses règles d'accès s'appliquent)
--   famille : dans la liste partagée (p_responsable : qui s'en occupe) · achat : dans À acheter, partagé
--   moi : la garder pour soi · ecarter : l'effacer
create or replace function public.regler_proposition(p_id uuid, p_choix text, p_responsable uuid default null)
returns void language plpgsql security invoker set search_path = '' as $$
declare p public.propositions;
begin
  select * into p from public.propositions x where x.id = p_id and x.user_id = auth.uid();
  if p.id is null then raise exception 'introuvable' using errcode = 'P0001'; end if;
  if p_choix in ('famille', 'achat') and p.action = 'attention' then raise exception 'courriel_douteux' using errcode = 'P0001'; end if;
  if p_choix = 'famille' then
    if p.jour is null then raise exception 'sans_date' using errcode = 'P0001'; end if;
    if p_responsable is not null and not exists (select 1 from public.membres m where m.id = p_responsable and m.foyer_id = private.mon_foyer()) then
      raise exception 'responsable_inconnu' using errcode = 'P0001';
    end if;
    insert into public.elements (foyer_id, genre, titre, jour, heure, enfant, source, responsable)
    values (private.mon_foyer(), case when p.categorie = 'facture' then 'payer' when p.action = 'lien' then 'formulaire' else 'activite' end,
            p.titre, p.jour, p.heure, p.enfant, 'Courriel', p_responsable)
    on conflict do nothing;
    delete from public.propositions x where x.id = p.id;
  elsif p_choix = 'achat' then
    insert into public.achats (foyer_id, texte, pour) values (private.mon_foyer(), p.titre, p.jour);
    delete from public.propositions x where x.id = p.id;
  elsif p_choix = 'moi' then
    if p.jour is null then raise exception 'sans_date' using errcode = 'P0001'; end if;
    update public.propositions x set statut = 'gardee', lien = null, lien_domaine = null, reponse = null, repondre_a = null, expediteur = '' where x.id = p.id;
  elsif p_choix = 'ecarter' then
    delete from public.propositions x where x.id = p.id;
  else raise exception 'choix_inconnu' using errcode = 'P0001';
  end if;
end $$;
revoke all on function public.regler_proposition(uuid, text, uuid) from public, anon;
grant execute on function public.regler_proposition(uuid, text, uuid) to authenticated;

-- Réserver une lecture par l'IA (serveur seulement) : faux si le plafond du jour ou du mois est atteint
create or replace function public.reserver_lecture(p_foyer uuid, p_jour int, p_mois int)
returns boolean language plpgsql security definer set search_path = '' as $$
declare k int;
begin
  perform pg_advisory_xact_lock(hashtextextended('lecture:' || p_foyer::text, 0));
  if (select coalesce(sum(l.n), 0) from public.lectures l where l.foyer_id = p_foyer and l.jour >= date_trunc('month', current_date)::date) >= p_mois then return false; end if;
  insert into public.lectures as l (foyer_id, n) values (p_foyer, 1)
  on conflict (foyer_id, jour) do update set n = l.n + 1 where l.n < p_jour
  returning l.n into k;
  return k is not null;
end $$;
revoke all on function public.reserver_lecture(uuid, int, int) from public, anon, authenticated;
grant execute on function public.reserver_lecture(uuid, int, int) to service_role;

-- Ménage, chaque nuit : propositions de plus de 30 jours, rappels personnels passés, vieux compteurs
create or replace function private.menage_courriels()
returns void language sql security definer set search_path = '' as $$
  delete from public.propositions where (statut = 'proposee' and cree < now() - interval '30 days') or (statut = 'gardee' and jour < current_date - 7);
  delete from public.lectures where jour < current_date - 62;
$$;
revoke all on function private.menage_courriels() from public, anon, authenticated;
select cron.schedule('menage-courriels-vestibule', '20 8 * * *', 'select private.menage_courriels()');

-- Télécharger mes données (Loi 25) : on ajoute les courriels à confirmer. L'adresse secrète et les liens ne sortent pas.
create or replace function public.mes_donnees(p_app text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  s text := nullif(auth.jwt() ->> 'sub', '');
  f uuid := private.mon_foyer();
begin
  if s is null then raise exception 'non_connecte' using errcode = '42501'; end if;
  return jsonb_build_object(
    'foyer', (select to_jsonb(x) - array['code_courriel','jeton_calendrier'] from public.foyers x where x.id = f),
    'moi', coalesce((select jsonb_agg(to_jsonb(x)) from public.membres x where x.user_id::text = s), '[]'),
    'membres_du_foyer', coalesce((select jsonb_agg(jsonb_build_object('prenom', x.prenom, 'role', x.role)) from public.membres x where x.foyer_id = f), '[]'),
    'achats', coalesce((select jsonb_agg(to_jsonb(x)) from public.achats x where x.foyer_id = f), '[]'),
    'elements', coalesce((select jsonb_agg(to_jsonb(x)) from public.elements x where x.foyer_id = f), '[]'),
    'enfants', coalesce((select jsonb_agg(to_jsonb(x)) from public.enfants x where x.foyer_id = f), '[]'),
    'gens', coalesce((select jsonb_agg(to_jsonb(x)) from public.gens x where x.foyer_id = f), '[]'),
    'mes_courriels_a_confirmer', coalesce((select jsonb_agg(to_jsonb(x) - array['lien']) from public.propositions x where x.user_id::text = s), '[]'),
    'mes_depots', coalesce((select jsonb_agg(to_jsonb(x)) from public.depots x where x.user_id::text = s), '[]'),
    'mes_moments', coalesce((select jsonb_agg(to_jsonb(x)) from public.moments x where x.user_id::text = s), '[]'),
    'mes_envois', coalesce((select jsonb_agg(to_jsonb(x)) from public.envois x where x.user_id::text = s), '[]'),
    'mes_reglages_prives', coalesce((select jsonb_agg(to_jsonb(x)) from public.prives x where x.user_id::text = s), '[]'),
    'mes_notifications', coalesce((select jsonb_agg(to_jsonb(x) - array['endpoint','p256dh','auth']) from public.abonnements x where x.user_id::text = s), '[]'));
end $$;
revoke all on function public.mes_donnees(text) from public, anon;
grant execute on function public.mes_donnees(text) to authenticated;
