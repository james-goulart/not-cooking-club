-- Landscape (4:3) dish photos so cards show the whole dish without grey bars.
-- Upload the *-wide.webp and *-wide-card.webp files to the public "catalogue" bucket first.
-- Trays are rotated with the light kept on top; Kirill's jars sit on an extended studio background.
begin;

update public.dishes set image_path = replace(image_path, '/catalogue/lasagna-bolognese.webp', '/catalogue/lasagna-bolognese-wide.webp') where image_path like '%/catalogue/lasagna-bolognese.webp';
update public.dishes set image_path = replace(image_path, '/catalogue/lasagna-pesto.webp', '/catalogue/lasagna-pesto-wide.webp') where image_path like '%/catalogue/lasagna-pesto.webp';
update public.dishes set image_path = replace(image_path, '/catalogue/tiramisu.webp', '/catalogue/tiramisu-wide.webp') where image_path like '%/catalogue/tiramisu.webp';
update public.dishes set image_path = replace(image_path, '/catalogue/tiramisu-no-alcohol.webp', '/catalogue/tiramisu-no-alcohol-wide.webp') where image_path like '%/catalogue/tiramisu-no-alcohol.webp';
update public.dishes set image_path = replace(image_path, '/catalogue/parmigiana.webp', '/catalogue/parmigiana-wide.webp') where image_path like '%/catalogue/parmigiana.webp';
update public.dishes set image_path = replace(image_path, '/catalogue/involtini-pollo.webp', '/catalogue/involtini-pollo-wide.webp') where image_path like '%/catalogue/involtini-pollo.webp';
update public.dishes set image_path = replace(image_path, '/catalogue/polpette.webp', '/catalogue/polpette-wide.webp') where image_path like '%/catalogue/polpette.webp';
update public.dishes set image_path = replace(image_path, '/catalogue/kirill-blackcurrant-jam-v2.webp', '/catalogue/kirill-blackcurrant-jam-wide.webp') where image_path like '%/catalogue/kirill-blackcurrant-jam-v2.webp';
update public.dishes set image_path = replace(image_path, '/catalogue/kirill-sauerkraut-v2.webp', '/catalogue/kirill-sauerkraut-wide.webp') where image_path like '%/catalogue/kirill-sauerkraut-v2.webp';
update public.dishes set image_path = replace(image_path, '/catalogue/kirill-lecho-v2.webp', '/catalogue/kirill-lecho-wide.webp') where image_path like '%/catalogue/kirill-lecho-v2.webp';
update public.dishes set image_path = replace(image_path, '/catalogue/kirill-sea-buckthorn-jam-v2.webp', '/catalogue/kirill-sea-buckthorn-jam-wide.webp') where image_path like '%/catalogue/kirill-sea-buckthorn-jam-v2.webp';
update public.dishes set image_path = replace(image_path, '/catalogue/kirill-tkemali-v2.webp', '/catalogue/kirill-tkemali-wide.webp') where image_path like '%/catalogue/kirill-tkemali-v2.webp';
update public.dishes set image_path = replace(image_path, '/catalogue/kirill-caviar.webp', '/catalogue/kirill-caviar-wide.webp') where image_path like '%/catalogue/kirill-caviar.webp';
update public.dishes set image_path = replace(image_path, '/catalogue/vita-buckwheat-bread.webp', '/catalogue/vita-buckwheat-bread-wide.webp') where image_path like '%/catalogue/vita-buckwheat-bread.webp';

commit;
