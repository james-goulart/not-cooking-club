-- LOCAL FIXTURE SEED. Fictional cooks and phone numbers.
-- Do not run this against the shared production database.
-- The seed stops unless this session opts in. In a disposable database, uncomment the set_config line.
begin;

-- Uncomment the next line only on a disposable local database, then run this file.
-- select set_config('ntec.allow_fixture_seed', 'on', true);

do $$
begin
  if current_setting('ntec.allow_fixture_seed', true) is distinct from 'on' then
    raise exception 'Fixture seed blocked. For a local database only: select set_config(''ntec.allow_fixture_seed'', ''on'', true);';
  end if;
end $$;

insert into public.cooks (
  id, slug, display_name, bio_pt, bio_en, neighborhood, city, image_path, whatsapp_e164, active
) values
  ($q$cook_aisha$q$, $q$aisha-benali$q$, $q$Aisha Benali$q$, $q$Tajines, harira e pratos de forno. Cozinha de família em Arroios, sempre com pão à parte.$q$, $q$Tagines, harira, and oven dishes. Family cooking in Arroios, bread always on the side.$q$, $q$Arroios$q$, $q$Lisboa$q$, null, $q$+351910000003$q$, true),
  ($q$cook_ines$q$, $q$ines-ferreira$q$, $q$Inês Ferreira$q$, $q$Comida de tacho e forno em Alcântara. Mais legumes, massa e doce de casa do que carne.$q$, $q$Pot and oven food in Alcântara. More vegetables, pasta, and home pudding than meat.$q$, $q$Alcântara$q$, $q$Lisboa$q$, null, $q$+351910000005$q$, true),
  ($q$cook_kenji$q$, $q$kenji-okada$q$, $q$Kenji Okada$q$, $q$Refeições japonesas de casa, feitas de manhã na Mouraria para levar ao almoço.$q$, $q$Home-style Japanese meals, cooked in the morning in Mouraria and packed for lunch.$q$, $q$Mouraria$q$, $q$Lisboa$q$, null, $q$+351910000002$q$, true),
  ($q$cook_marta$q$, $q$marta-alves$q$, $q$Marta Alves$q$, $q$Cozinha de panela ao domingo, no Campo de Ourique. Caldos, assados e o que sobra da mesa de casa.$q$, $q$Sunday-pot cooking in Campo de Ourique. Soups, roasts, and whatever is left from the family table.$q$, $q$Campo de Ourique$q$, $q$Lisboa$q$, null, $q$+351910000001$q$, true),
  ($q$cook_rui$q$, $q$rui-costa$q$, $q$Rui Costa$q$, $q$Marmitas da semana em Alvalade. Taças simples, porções medidas, sem menu de restaurante.$q$, $q$Weekday meal prep in Alvalade. Plain bowls, measured portions, nothing like a restaurant menu.$q$, $q$Alvalade$q$, $q$Lisboa$q$, null, $q$+351910000004$q$, true)
on conflict (id) do update set
  slug = excluded.slug,
  display_name = excluded.display_name,
  bio_pt = excluded.bio_pt,
  bio_en = excluded.bio_en,
  neighborhood = excluded.neighborhood,
  city = excluded.city,
  image_path = excluded.image_path,
  whatsapp_e164 = excluded.whatsapp_e164,
  active = excluded.active;

insert into public.dishes (
  id, slug, cook_id, name_pt, name_en, description_pt, description_en,
  price_cents, currency, servings, allergens, available, image_path
) values
  ($q$dish_01$q$, $q$caldo-verde$q$, $q$cook_marta$q$, $q$Caldo verde$q$, $q$Kale soup$q$, $q$Couve, batata e uma rodela de chouriço.$q$, $q$Kale, potato, and a slice of chouriço.$q$, 750, 'EUR', 4, '{}'::text[], true, null),
  ($q$dish_02$q$, $q$bacalhau-a-bras$q$, $q$cook_marta$q$, $q$Bacalhau à Brás$q$, $q$Salt-cod hash$q$, $q$Bacalhau desfiado, batata palha e ovo.$q$, $q$Shredded salt cod, shoestring potatoes, and egg.$q$, 1450, 'EUR', 2, array[$q$fish$q$, $q$eggs$q$, $q$milk$q$]::text[], true, null),
  ($q$dish_03$q$, $q$arroz-de-pato$q$, $q$cook_marta$q$, $q$Arroz de pato$q$, $q$Duck rice$q$, $q$Arroz de forno com pato desfiado e chouriço.$q$, $q$Oven rice with shredded duck and chouriço.$q$, 1600, 'EUR', 3, '{}'::text[], true, null),
  ($q$dish_04$q$, $q$sopa-de-legumes$q$, $q$cook_marta$q$, $q$Sopa de legumes$q$, $q$Vegetable soup$q$, $q$Legumes da semana, passados, sem carne.$q$, $q$This week's vegetables, blended, no meat.$q$, 650, 'EUR', 4, '{}'::text[], true, null),
  ($q$dish_05$q$, $q$frango-assado$q$, $q$cook_marta$q$, $q$Frango assado$q$, $q$Roast chicken$q$, $q$Frango de forno com batata e limão.$q$, $q$Oven chicken with potato and lemon.$q$, 1200, 'EUR', 3, '{}'::text[], true, null),
  ($q$dish_06$q$, $q$acorda-de-marisco$q$, $q$cook_marta$q$, $q$Açorda de marisco$q$, $q$Seafood bread stew$q$, $q$Pão, coentros e marisco.$q$, $q$Bread, coriander, and shellfish.$q$, 1800, 'EUR', 2, array[$q$gluten$q$, $q$crustaceans$q$, $q$molluscs$q$]::text[], true, null),
  ($q$dish_07$q$, $q$feijoada$q$, $q$cook_marta$q$, $q$Feijoada à transmontana$q$, $q$Bean and pork stew$q$, $q$Feijão e carnes fumadas, para partilhar.$q$, $q$Beans and smoked pork, meant for sharing.$q$, 1400, 'EUR', 4, '{}'::text[], true, null),
  ($q$dish_08$q$, $q$arroz-de-atum$q$, $q$cook_marta$q$, $q$Arroz de tomate com atum$q$, $q$Tomato rice with tuna$q$, $q$Arroz de tomate e atum de lata, simples.$q$, $q$Tomato rice and tinned tuna, nothing fancy.$q$, 1100, 'EUR', 3, array[$q$fish$q$]::text[], true, null),
  ($q$dish_09$q$, $q$porco-alentejana$q$, $q$cook_marta$q$, $q$Carne de porco à alentejana$q$, $q$Pork with clams$q$, $q$Porco frito, amêijoas e pickles.$q$, $q$Fried pork, clams, and pickles.$q$, 1700, 'EUR', 3, array[$q$molluscs$q$]::text[], true, null),
  ($q$dish_10$q$, $q$pudim-de-pao$q$, $q$cook_marta$q$, $q$Pudim de pão$q$, $q$Bread pudding$q$, $q$Pão de véspera, leite e canela. Esgotado nesta fornada.$q$, $q$Yesterday's bread, milk, and cinnamon. Sold out this batch.$q$, 800, 'EUR', 6, array[$q$gluten$q$, $q$eggs$q$, $q$milk$q$]::text[], false, null),
  ($q$dish_11$q$, $q$karaage-bento$q$, $q$cook_kenji$q$, $q$Bento de karaage$q$, $q$Karaage bento$q$, $q$Frango frito, arroz e pickles.$q$, $q$Fried chicken, rice, and pickles.$q$, 1350, 'EUR', 1, array[$q$gluten$q$, $q$soy$q$]::text[], true, null),
  ($q$dish_12$q$, $q$miso-gohan$q$, $q$cook_kenji$q$, $q$Sopa de miso e arroz$q$, $q$Miso soup with rice$q$, $q$Miso, tofu e uma taça de arroz.$q$, $q$Miso, tofu, and a bowl of rice.$q$, 900, 'EUR', 1, array[$q$soy$q$]::text[], true, null),
  ($q$dish_13$q$, $q$salmao-teriyaki$q$, $q$cook_kenji$q$, $q$Salmão teriyaki$q$, $q$Teriyaki salmon$q$, $q$Salmão grelhado, molho doce e arroz.$q$, $q$Grilled salmon, sweet glaze, and rice.$q$, 1550, 'EUR', 1, array[$q$fish$q$, $q$soy$q$]::text[], true, null),
  ($q$dish_14$q$, $q$gyoza-legumes$q$, $q$cook_kenji$q$, $q$Gyozas de legumes$q$, $q$Vegetable gyoza$q$, $q$Oito gyozas de legumes, para dois.$q$, $q$Eight vegetable gyoza, for two.$q$, 1000, 'EUR', 2, array[$q$gluten$q$, $q$soy$q$]::text[], true, null),
  ($q$dish_15$q$, $q$oyakodon$q$, $q$cook_kenji$q$, $q$Oyakodon$q$, $q$Chicken and egg rice$q$, $q$Frango e ovo sobre arroz.$q$, $q$Chicken and egg over rice.$q$, 1250, 'EUR', 1, array[$q$eggs$q$, $q$soy$q$]::text[], true, null),
  ($q$dish_16$q$, $q$tamagoyaki$q$, $q$cook_kenji$q$, $q$Tamagoyaki$q$, $q$Sweet rolled omelette$q$, $q$Omelete doce enrolada, fria.$q$, $q$Sweet rolled omelette, served cold.$q$, 700, 'EUR', 1, array[$q$eggs$q$]::text[], true, null),
  ($q$dish_17$q$, $q$katsu-curry$q$, $q$cook_kenji$q$, $q$Caril de katsu$q$, $q$Katsu curry$q$, $q$Costeleta panada, caril e arroz.$q$, $q$Breaded cutlet, curry, and rice.$q$, 1450, 'EUR', 1, array[$q$gluten$q$, $q$soy$q$]::text[], true, null),
  ($q$dish_18$q$, $q$soba-fria$q$, $q$cook_kenji$q$, $q$Soba fria$q$, $q$Cold soba$q$, $q$Massa soba fria com molho.$q$, $q$Cold soba noodles with dipping sauce.$q$, 1100, 'EUR', 1, array[$q$gluten$q$, $q$soy$q$]::text[], true, null),
  ($q$dish_19$q$, $q$salada-hijiki$q$, $q$cook_kenji$q$, $q$Salada de hijiki$q$, $q$Hijiki salad$q$, $q$Alga hijiki, cenoura e sésamo.$q$, $q$Hijiki seaweed, carrot, and sesame.$q$, 850, 'EUR', 2, array[$q$soy$q$, $q$sesame$q$]::text[], true, null),
  ($q$dish_20$q$, $q$beringela-miso$q$, $q$cook_kenji$q$, $q$Beringela com miso$q$, $q$Miso eggplant$q$, $q$Beringela assada com miso.$q$, $q$Roasted eggplant with miso.$q$, 950, 'EUR', 2, array[$q$soy$q$]::text[], true, null),
  ($q$dish_21$q$, $q$cuscuz-frango$q$, $q$cook_aisha$q$, $q$Cuscuz de frango$q$, $q$Chicken couscous$q$, $q$Cuscuz, frango e legumes.$q$, $q$Couscous, chicken, and vegetables.$q$, 1300, 'EUR', 3, array[$q$gluten$q$]::text[], true, null),
  ($q$dish_22$q$, $q$tajine-legumes$q$, $q$cook_aisha$q$, $q$Tajine de legumes$q$, $q$Vegetable tagine$q$, $q$Legumes de forno com especiarias.$q$, $q$Oven vegetables with warm spices.$q$, 1150, 'EUR', 3, '{}'::text[], true, null),
  ($q$dish_23$q$, $q$harira$q$, $q$cook_aisha$q$, $q$Harira$q$, $q$Lentil and tomato soup$q$, $q$Sopa de lentilhas, grão e tomate.$q$, $q$Lentil, chickpea, and tomato soup.$q$, 700, 'EUR', 4, array[$q$gluten$q$]::text[], true, null),
  ($q$dish_24$q$, $q$kefta-arroz$q$, $q$cook_aisha$q$, $q$Kefta com arroz$q$, $q$Kefta with rice$q$, $q$Almôndegas de carne e arroz.$q$, $q$Beef meatballs and rice.$q$, 1250, 'EUR', 2, '{}'::text[], true, null),
  ($q$dish_25$q$, $q$chakchouka$q$, $q$cook_aisha$q$, $q$Chakchouka de grão$q$, $q$Chickpea chakchouka$q$, $q$Tomate, pimento e grão.$q$, $q$Tomato, pepper, and chickpeas.$q$, 980, 'EUR', 2, '{}'::text[], true, null),
  ($q$dish_26$q$, $q$peixe-chermoula$q$, $q$cook_aisha$q$, $q$Peixe com chermoula$q$, $q$Fish with chermoula$q$, $q$Peixe de forno com molho de ervas.$q$, $q$Baked fish with a herb sauce.$q$, 1500, 'EUR', 2, array[$q$fish$q$]::text[], true, null),
  ($q$dish_27$q$, $q$batata-hara$q$, $q$cook_aisha$q$, $q$Batata hara$q$, $q$Spiced potatoes$q$, $q$Batata frita com cominhos e pimentão.$q$, $q$Potatoes with cumin and paprika.$q$, 800, 'EUR', 3, '{}'::text[], true, null),
  ($q$dish_28$q$, $q$borrego-assado$q$, $q$cook_aisha$q$, $q$Prato de borrego assado$q$, $q$Roast lamb plate$q$, $q$Borrego de forno e legumes.$q$, $q$Oven lamb and vegetables.$q$, 1750, 'EUR', 2, '{}'::text[], true, null),
  ($q$dish_29$q$, $q$zaalouk$q$, $q$cook_aisha$q$, $q$Zaalouk$q$, $q$Smoky eggplant salad$q$, $q$Beringela fumada e tomate.$q$, $q$Smoked eggplant and tomato.$q$, 750, 'EUR', 3, '{}'::text[], true, null),
  ($q$dish_30$q$, $q$laranja-canela$q$, $q$cook_aisha$q$, $q$Laranja com canela$q$, $q$Orange with cinnamon$q$, $q$Laranja, canela e um fio de mel.$q$, $q$Orange, cinnamon, and a thread of honey.$q$, 550, 'EUR', 2, '{}'::text[], true, null),
  ($q$dish_31$q$, $q$taca-frango$q$, $q$cook_rui$q$, $q$Taça de frango e arroz$q$, $q$Chicken rice bowl$q$, $q$Frango grelhado, arroz e brócolos.$q$, $q$Grilled chicken, rice, and broccoli.$q$, 1100, 'EUR', 1, '{}'::text[], true, null),
  ($q$dish_32$q$, $q$taca-peru$q$, $q$cook_rui$q$, $q$Taça de peru e quinoa$q$, $q$Turkey quinoa bowl$q$, $q$Peru, quinoa e pepino.$q$, $q$Turkey, quinoa, and cucumber.$q$, 1200, 'EUR', 1, '{}'::text[], true, null),
  ($q$dish_33$q$, $q$taca-tofu$q$, $q$cook_rui$q$, $q$Taça de tofu e amendoim$q$, $q$Tofu peanut bowl$q$, $q$Tofu, molho de amendoim e arroz.$q$, $q$Tofu, peanut sauce, and rice.$q$, 1050, 'EUR', 1, array[$q$soy$q$, $q$peanuts$q$]::text[], true, null),
  ($q$dish_34$q$, $q$vaca-batata-doce$q$, $q$cook_rui$q$, $q$Vaca e batata-doce$q$, $q$Beef and sweet potato$q$, $q$Vaca salteada e batata-doce assada.$q$, $q$Seared beef and roasted sweet potato.$q$, 1350, 'EUR', 1, '{}'::text[], true, null),
  ($q$dish_35$q$, $q$massa-atum$q$, $q$cook_rui$q$, $q$Salada de massa com atum$q$, $q$Tuna pasta salad$q$, $q$Massa fria, atum e milho.$q$, $q$Cold pasta, tuna, and sweetcorn.$q$, 1000, 'EUR', 1, array[$q$gluten$q$, $q$fish$q$]::text[], true, null),
  ($q$dish_36$q$, $q$taca-salmao$q$, $q$cook_rui$q$, $q$Taça de salmão e cereais$q$, $q$Salmon grain bowl$q$, $q$Salmão, cevada e feijão-verde.$q$, $q$Salmon, barley, and green beans.$q$, 1450, 'EUR', 1, array[$q$fish$q$, $q$gluten$q$]::text[], true, null),
  ($q$dish_37$q$, $q$bolonhesa-lentilhas$q$, $q$cook_rui$q$, $q$Bolonhesa de lentilhas$q$, $q$Lentil bolognese$q$, $q$Lentilhas e molho de tomate, para dois.$q$, $q$Lentils and tomato sauce, for two.$q$, 980, 'EUR', 2, '{}'::text[], true, null),
  ($q$dish_38$q$, $q$frango-iogurte$q$, $q$cook_rui$q$, $q$Frango com iogurte$q$, $q$Yogurt chicken$q$, $q$Frango marinado em iogurte e arroz.$q$, $q$Yogurt-marinated chicken and rice.$q$, 1150, 'EUR', 1, array[$q$milk$q$]::text[], true, null),
  ($q$dish_39$q$, $q$massa-pesto$q$, $q$cook_rui$q$, $q$Massa com pesto$q$, $q$Pesto pasta$q$, $q$Massa, pesto e um fio de azeite.$q$, $q$Pasta, pesto, and a thread of olive oil.$q$, 1050, 'EUR', 1, array[$q$gluten$q$, $q$milk$q$, $q$nuts$q$]::text[], true, null),
  ($q$dish_40$q$, $q$aveia-noite$q$, $q$cook_rui$q$, $q$Aveia de noite$q$, $q$Overnight oats$q$, $q$Aveia, leite e fruta.$q$, $q$Oats, milk, and fruit.$q$, 650, 'EUR', 1, array[$q$gluten$q$, $q$milk$q$]::text[], true, null),
  ($q$dish_41$q$, $q$arroz-tomate$q$, $q$cook_ines$q$, $q$Arroz de tomate$q$, $q$Tomato rice$q$, $q$Arroz de tomate de panela.$q$, $q$Stovetop tomato rice.$q$, 700, 'EUR', 3, '{}'::text[], true, null),
  ($q$dish_42$q$, $q$grao-espinafres$q$, $q$cook_ines$q$, $q$Grão com espinafres$q$, $q$Chickpeas and spinach$q$, $q$Grão estufado com espinafres.$q$, $q$Stewed chickpeas with spinach.$q$, 900, 'EUR', 3, '{}'::text[], true, null),
  ($q$dish_43$q$, $q$risotto-cogumelos$q$, $q$cook_ines$q$, $q$Risotto de cogumelos$q$, $q$Mushroom risotto$q$, $q$Arroz cremoso de cogumelos.$q$, $q$Creamy mushroom rice.$q$, 1250, 'EUR', 2, array[$q$milk$q$]::text[], true, null),
  ($q$dish_44$q$, $q$lasanha-legumes$q$, $q$cook_ines$q$, $q$Lasanha de legumes$q$, $q$Vegetable lasagne$q$, $q$Lasanha de forno com legumes.$q$, $q$Baked vegetable lasagne.$q$, 1300, 'EUR', 4, array[$q$gluten$q$, $q$milk$q$]::text[], true, null),
  ($q$dish_45$q$, $q$chili-feijao$q$, $q$cook_ines$q$, $q$Chili de feijão preto$q$, $q$Black bean chili$q$, $q$Feijão preto, tomate e cominhos.$q$, $q$Black beans, tomato, and cumin.$q$, 1100, 'EUR', 3, '{}'::text[], true, null),
  ($q$dish_46$q$, $q$sopa-abobora$q$, $q$cook_ines$q$, $q$Sopa de abóbora$q$, $q$Pumpkin soup$q$, $q$Abóbora assada e um fio de azeite.$q$, $q$Roasted pumpkin and a thread of olive oil.$q$, 650, 'EUR', 4, '{}'::text[], true, null),
  ($q$dish_47$q$, $q$prato-halloumi$q$, $q$cook_ines$q$, $q$Prato de halloumi$q$, $q$Halloumi grain plate$q$, $q$Halloumi grelhado e cereais.$q$, $q$Grilled halloumi and grains.$q$, 1200, 'EUR', 1, array[$q$milk$q$, $q$gluten$q$]::text[], true, null),
  ($q$dish_48$q$, $q$pimento-caprese$q$, $q$cook_ines$q$, $q$Pimento recheado caprese$q$, $q$Caprese stuffed pepper$q$, $q$Pimento, tomate e queijo.$q$, $q$Pepper, tomato, and cheese.$q$, 1150, 'EUR', 2, array[$q$milk$q$]::text[], true, null),
  ($q$dish_49$q$, $q$frittata-ervas$q$, $q$cook_ines$q$, $q$Frittata de ervas$q$, $q$Herb frittata$q$, $q$Ovos, ervas e queijo, para dois.$q$, $q$Eggs, herbs, and cheese, for two.$q$, 950, 'EUR', 2, array[$q$eggs$q$, $q$milk$q$]::text[], true, null),
  ($q$dish_50$q$, $q$crumble-maca$q$, $q$cook_ines$q$, $q$Crumble de maçã$q$, $q$Apple crumble$q$, $q$Maçã assada com cobertura de aveia.$q$, $q$Baked apple with an oat topping.$q$, 800, 'EUR', 4, array[$q$gluten$q$]::text[], true, null)
on conflict (id) do update set
  slug = excluded.slug,
  cook_id = excluded.cook_id,
  name_pt = excluded.name_pt,
  name_en = excluded.name_en,
  description_pt = excluded.description_pt,
  description_en = excluded.description_en,
  price_cents = excluded.price_cents,
  currency = excluded.currency,
  servings = excluded.servings,
  allergens = excluded.allergens,
  available = excluded.available,
  image_path = excluded.image_path;

commit;
