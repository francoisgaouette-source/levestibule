-- Gardiens de confiance (étape 1, 2 décembre 2026) : dans l'onglet Gens, certaines personnes de l'entourage
-- sont marquées « gardien », avec leur cellulaire. Devant un congé, une sortie hâtive ou un conflit d'horaire,
-- l'app prépare un texto que le parent envoie lui-même depuis son téléphone (l'app n'envoie rien).
-- Quand quelqu'un accepte, l'élément de l'école garde qui s'occupe des enfants (garde_par).
-- Les règles d'accès existantes (foyer_lecture, foyer_ecriture) couvrent ces colonnes : chaque foyer ne voit que lui.

alter table public.gens
  add column if not exists gardien boolean not null default false,
  add column if not exists telephone text check (telephone is null or length(telephone) between 7 and 30);

alter table public.elements
  add column if not exists garde_par uuid references public.gens(id) on delete set null;
