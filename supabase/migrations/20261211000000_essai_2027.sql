-- L'achat n'est pas encore ouvert : l'essai des nouveaux foyers va jusqu'au 30 septembre 2027 (décision de Francois, décembre 2026).
-- Jamais moins de 30 jours : après le 31 août 2027, on revient de soi-même à l'essai de 30 jours.
-- Ne touche aucun foyer existant. Pour revenir en arrière : alter column essai_fin set default now() + interval '30 days';
alter table public.foyers alter column essai_fin
  set default greatest(now() + interval '30 days', '2027-09-30 23:59:59 America/Toronto'::timestamptz);
