-- Mes données (Loi 25, compétence etabli-reglages, 6 décembre 2026) : tout ce que Le Vestibule garde de la personne connectée, en un jsonb.
-- Appelée par les Réglages de l'app (reglages.js, bouton « Télécharger mes données ») et par compte.letabli.ai, avec le jeton du compte commun.
-- Seulement les lignes de la personne connectée (ou de son foyer / ses groupes, là où l'app les partage); jamais un jeton, une clé ou un secret.
-- Le Vestibule est partagé par foyer (private.mon_foyer()). Des autres membres, seulement le prénom et le rôle.
-- Le code de courriel et le jeton du calendrier du foyer, et les clés de notification, ne sortent pas.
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
    'mes_depots', coalesce((select jsonb_agg(to_jsonb(x)) from public.depots x where x.user_id::text = s), '[]'),
    'mes_moments', coalesce((select jsonb_agg(to_jsonb(x)) from public.moments x where x.user_id::text = s), '[]'),
    'mes_envois', coalesce((select jsonb_agg(to_jsonb(x)) from public.envois x where x.user_id::text = s), '[]'),
    'mes_reglages_prives', coalesce((select jsonb_agg(to_jsonb(x)) from public.prives x where x.user_id::text = s), '[]'),
    'mes_notifications', coalesce((select jsonb_agg(to_jsonb(x) - array['endpoint','p256dh','auth']) from public.abonnements x where x.user_id::text = s), '[]'));
end $$;
revoke all on function public.mes_donnees(text) from public, anon;
grant execute on function public.mes_donnees(text) to authenticated;
