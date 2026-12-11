-- Essais des courriels de la vie familiale (bloc annulé : rien ne reste dans la base). À lancer après la migration 20261210000000.
-- Deux parents inventés d'un même foyer (A et B) et une étrangère (C).
begin;
insert into public.foyers (id, proprio) values ('00000000-0000-0000-0000-0000000000f1', '00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-0000000000f2', '00000000-0000-0000-0000-00000000000c');
insert into public.membres (id, foyer_id, user_id, prenom) values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000f1', '00000000-0000-0000-0000-00000000000a', 'A'),
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000f1', '00000000-0000-0000-0000-00000000000b', 'B'),
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000f2', '00000000-0000-0000-0000-00000000000c', 'C');
insert into public.propositions (id, user_id, foyer_id, action, categorie, titre, jour) values
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-0000000000f1', 'rappel', 'facture', 'Essai 1', current_date + 3),
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-0000000000f1', 'calendrier', 'autre', 'Essai 2', current_date + 3),
  ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-0000000000f1', 'attention', 'autre', 'Essai 3', null);
set local role authenticated;
do $$
declare n int; c text; ko boolean;
  a constant text := '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
  b constant text := '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
  e constant text := '{"sub":"00000000-0000-0000-0000-00000000000c","role":"authenticated"}';
begin
  -- 1. Le coparent (B) et l'étrangère (C) ne voient ni ne touchent rien de A
  foreach c in array array[b, e] loop
    perform set_config('request.jwt.claims', c, true);
    select count(*) into n from public.propositions; if n <> 0 then raise exception 'ECHEC : un autre voit les courriels de A'; end if;
    delete from public.propositions; get diagnostics n = row_count; if n <> 0 then raise exception 'ECHEC : un autre efface'; end if;
    update public.propositions set statut = 'gardee'; get diagnostics n = row_count; if n <> 0 then raise exception 'ECHEC : un autre modifie'; end if;
    ko := false; begin perform public.regler_proposition('00000000-0000-0000-0000-000000000001', 'famille'); exception when others then ko := true; end;
    if not ko then raise exception 'ECHEC : un autre règle la proposition de A'; end if;
  end loop;
  -- 2. A voit les siennes, mais ne peut ni en créer, ni les donner à un autre, ni changer le titre
  perform set_config('request.jwt.claims', a, true);
  select count(*) into n from public.propositions; if n <> 3 then raise exception 'ECHEC : A voit % propositions', n; end if;
  ko := false; begin insert into public.propositions (user_id, foyer_id, action, titre) values ('00000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-0000000000f1', 'rappel', 'x'); exception when insufficient_privilege then ko := true; end;
  if not ko then raise exception 'ECHEC : A crée une proposition'; end if;
  ko := false; begin update public.propositions set user_id = '00000000-0000-0000-0000-00000000000b'; exception when insufficient_privilege then ko := true; end;
  if not ko then raise exception 'ECHEC : A change le destinataire'; end if;
  ko := false; begin perform public.reserver_lecture('00000000-0000-0000-0000-0000000000f1', 1, 1); exception when insufficient_privilege then ko := true; end;
  if not ko then raise exception 'ECHEC : le plafond est ouvert à l''app'; end if;
  -- 3. Régler : confier à B, refuser un membre d'un autre foyer, refuser de partager un courriel douteux, garder pour soi
  ko := false; begin perform public.regler_proposition('00000000-0000-0000-0000-000000000001', 'famille', '00000000-0000-0000-0000-0000000000c1'); exception when others then ko := true; end;
  if not ko then raise exception 'ECHEC : confié à quelqu''un d''un autre foyer'; end if;
  perform public.regler_proposition('00000000-0000-0000-0000-000000000001', 'famille', '00000000-0000-0000-0000-0000000000b1');
  ko := false; begin perform public.regler_proposition('00000000-0000-0000-0000-000000000003', 'famille'); exception when others then ko := true; end;
  if not ko then raise exception 'ECHEC : courriel douteux partagé'; end if;
  perform public.regler_proposition('00000000-0000-0000-0000-000000000002', 'moi');
  select count(*) into n from public.propositions where statut = 'gardee'; if n <> 1 then raise exception 'ECHEC : pas gardée'; end if;
  -- 4. Adresse personnelle : stable, secrète
  c := public.mon_adresse(); if c !~ '^[a-f0-9]{12}$' or c <> public.mon_adresse() then raise exception 'ECHEC : adresse'; end if;
  if public.mes_donnees('le-vestibule')::text like '%' || c || '%' then raise exception 'ECHEC : adresse secrète exportée'; end if;
  -- 5. B voit ce que A a partagé, et rien d'autre
  perform set_config('request.jwt.claims', b, true);
  select count(*) into n from public.elements where titre = 'Essai 1' and genre = 'payer' and responsable = '00000000-0000-0000-0000-0000000000b1'; if n <> 1 then raise exception 'ECHEC : partage'; end if;
  select count(*) into n from public.adresses_privees; if n <> 0 then raise exception 'ECHEC : B voit l''adresse de A'; end if;
  if public.mes_donnees('le-vestibule')::text like '%Essai 2%' then raise exception 'ECHEC : B exporte les courriels de A'; end if;
  raise notice 'courriels : tous les essais réussis';
end $$;
-- 6. Plafond : la 3e lecture est refusée quand le plafond est de 2 par jour
set local role service_role;
do $$ begin
  if not public.reserver_lecture('00000000-0000-0000-0000-0000000000f1', 2, 300) or not public.reserver_lecture('00000000-0000-0000-0000-0000000000f1', 2, 300)
     or public.reserver_lecture('00000000-0000-0000-0000-0000000000f1', 2, 300) then raise exception 'ECHEC : plafond du jour'; end if;
end $$;
rollback;
