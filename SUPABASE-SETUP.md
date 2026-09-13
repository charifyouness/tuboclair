# ⭐ Système d'avis Supabase — mise en route (15 min)

Les avis s'affichent **immédiatement** sur le site, et tu les **modères** (gardes / supprimes) depuis le dashboard Supabase. Comme pour BET THERMICO.

## 1. Crée le projet
1. Va sur [supabase.com](https://supabase.com) → **New project** (plan gratuit suffisant).
2. Note le mot de passe de la base (tu n'en auras pas besoin ici, mais garde-le).

## 2. Crée la table `avis`
Dans Supabase → **SQL Editor** → colle et exécute ce script :

```sql
create table public.avis (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  prenom text not null,
  ville text,
  note int not null check (note between 1 and 5),
  avis text not null,
  numero_commande text not null,
  photo_url text
);

alter table public.avis enable row level security;

-- Tout le monde peut LIRE les avis (pour les afficher)
create policy "lecture publique avis" on public.avis
  for select to anon using (true);

-- Tout le monde peut AJOUTER un avis (le formulaire), avec garde-fous
create policy "ajout avis" on public.avis
  for insert to anon with check (
    char_length(prenom) between 1 and 60
    and char_length(avis) between 3 and 1000
    and char_length(coalesce(numero_commande,'')) between 1 and 40
    and note between 1 and 5
  );

-- ⚠️ Aucune policy UPDATE / DELETE pour "anon" :
--    personne ne peut modifier ni supprimer un avis depuis le site.
--    Toi seul supprimes depuis le dashboard (étape 5).
```

## 3. Crée le stockage des photos
1. Supabase → **Storage** → **New bucket** → nom exact : `avis-photos` → coche **Public bucket** → Create.
2. Storage → onglet **Policies** du bucket → ajoute une policy d'**upload** pour le rôle `anon` :
   - Allowed operation : **INSERT**
   - Target roles : `anon`
   - Policy definition : `bucket_id = 'avis-photos'`
   (La lecture est déjà publique car le bucket est public.)

## 4. Branche tes clés dans le site
1. Supabase → **Project Settings → API**. Copie **Project URL** et **anon public key**.
2. Ouvre `reviews.js` et remplace les 2 lignes du haut :
   ```js
   const SUPABASE_URL = 'https://TON-PROJET.supabase.co';   // ← ton Project URL
   const SUPABASE_ANON_KEY = 'TA_CLE_ANON_PUBLIQUE';        // ← ta clé anon (publique, OK dans le code)
   ```
3. Redéploie (GitHub → Netlify). C'est en ligne.

> La clé **anon** est faite pour le front — elle est publique. La sécurité vient des *policies* de l'étape 2 (personne ne peut supprimer/modifier).

## 5. Modérer les avis (garder / supprimer)
Supabase → **Table Editor → avis** : tu vois tous les avis reçus (nom, ville, note, texte, n° de commande, photo).
- Pour **supprimer** un avis (spam, injurieux, faux) : sélectionne la ligne → **Delete**. Il disparaît du site aussitôt.
- Le **n° de commande** te sert à vérifier qu'il s'agit d'un vrai client avant de le laisser.

## ✅ Résultat
- Le client publie → son avis (et sa photo) apparaît **tout de suite** sur `avis.html`.
- La **note moyenne + le nombre d'avis** se mettent à jour automatiquement, sur la page Avis **et** sous le titre du produit (récap ⭐).
- Toi, tu gardes la main : tu supprimes ce que tu veux depuis Supabase.

## Note légale (France)
Affiche des avis **authentiques** uniquement. Le mot « vérifiés » n'est justifié que si tu contrôles réellement le n° de commande de chaque avis publié — ce que ce système te permet de faire.
