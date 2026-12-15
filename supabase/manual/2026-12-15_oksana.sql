-- Add Oksana Vysotskaia (desserts, Benfica) to the production catalogue.
-- Run once against production after the PR that adds her to holiday-menu.ts is deployed.
-- Photos live in the public Supabase storage bucket "catalogue" (full and -card sizes).
begin;

insert into public.cooks (id, slug, display_name, bio_pt, bio_en, neighborhood, city, image_path, whatsapp_e164, active) values
  ($q$oksana$q$, $q$oksana-vysotskaia$q$, $q$Oksana Vysotskaia$q$, $q$Macarons and walnut cookies from a pastry chef in Benfica, Lisbon. Oksana has always baked for her family and friends, and during the pandemic she started learning to make macarons. For 15 years she worked as a family photographer, and now she photographs food, her own desserts included. The move to Lisbon changed a lot in her life and led her to the work she does today. She loves colour and small details, and she wants her desserts to please the eye as much as the taste. Pick up your order in Benfica, or Oksana delivers across Lisbon.$q$, $q$Macarons and walnut cookies from a pastry chef in Benfica, Lisbon. Oksana has always baked for her family and friends, and during the pandemic she started learning to make macarons. For 15 years she worked as a family photographer, and now she photographs food, her own desserts included. The move to Lisbon changed a lot in her life and led her to the work she does today. She loves colour and small details, and she wants her desserts to please the eye as much as the taste. Pick up your order in Benfica, or Oksana delivers across Lisbon.$q$, $q$Benfica$q$, $q$Lisbon$q$, $q$https://otevhklbfkwyieykiibi.supabase.co/storage/v1/object/public/catalogue/oksana-portrait.webp$q$, $q$+351913721341$q$, true)
on conflict (id) do update set
  slug = excluded.slug, display_name = excluded.display_name, bio_pt = excluded.bio_pt, bio_en = excluded.bio_en,
  neighborhood = excluded.neighborhood, city = excluded.city, image_path = excluded.image_path,
  whatsapp_e164 = excluded.whatsapp_e164, active = excluded.active;

insert into public.dishes (id, slug, cook_id, name_pt, name_en, description_pt, description_en, price_cents, currency, servings, allergens, available, image_path) values
  ($q$dish_oksana_oreshki$q$, $q$walnut-cookies-oreshki$q$, $q$oksana$q$, $q$Walnut cookies (oreshki)$q$, $q$Walnut cookies (oreshki)$q$, $q$Small shortbread shells baked in the shape of walnuts and sandwiched with dulce de leche. Oksana packs them in a gift box of at least 700 g.$q$, $q$Small shortbread shells baked in the shape of walnuts and sandwiched with dulce de leche. Oksana packs them in a gift box of at least 700 g.$q$, 5000, 'EUR', 8, array[$q$gluten$q$,$q$eggs$q$,$q$milk$q$]::text[], true, $q$https://otevhklbfkwyieykiibi.supabase.co/storage/v1/object/public/catalogue/oksana-oreshki.webp$q$),
  ($q$dish_oksana_macarons$q$, $q$assorted-macarons$q$, $q$oksana$q$, $q$Assorted macarons$q$, $q$Assorted macarons$q$, $q$Almond macarons in mixed flavours, €3.80 each, from 12 pieces. Oksana usually has an assortment ready, so ask her which flavours are in the box this week.$q$, $q$Almond macarons in mixed flavours, €3.80 each, from 12 pieces. Oksana usually has an assortment ready, so ask her which flavours are in the box this week.$q$, 4560, 'EUR', 4, array[$q$nuts$q$,$q$eggs$q$,$q$milk$q$]::text[], true, $q$https://otevhklbfkwyieykiibi.supabase.co/storage/v1/object/public/catalogue/oksana-macarons.webp$q$),
  ($q$dish_oksana_macarons_24$q$, $q$assorted-macarons-24$q$, $q$oksana$q$, $q$Assorted macarons$q$, $q$Assorted macarons$q$, $q$Almond macarons in mixed flavours, €3.80 each, from 12 pieces. Oksana usually has an assortment ready, so ask her which flavours are in the box this week.$q$, $q$Almond macarons in mixed flavours, €3.80 each, from 12 pieces. Oksana usually has an assortment ready, so ask her which flavours are in the box this week.$q$, 9120, 'EUR', 8, array[$q$nuts$q$,$q$eggs$q$,$q$milk$q$]::text[], true, $q$https://otevhklbfkwyieykiibi.supabase.co/storage/v1/object/public/catalogue/oksana-macarons.webp$q$)
on conflict (id) do update set
  slug = excluded.slug, name_pt = excluded.name_pt, name_en = excluded.name_en,
  description_pt = excluded.description_pt, description_en = excluded.description_en,
  price_cents = excluded.price_cents, servings = excluded.servings, allergens = excluded.allergens,
  available = excluded.available, image_path = excluded.image_path;

commit;
