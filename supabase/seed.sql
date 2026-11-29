-- All names, emails and addresses below are invented.
-- Keep stores.name and stores.industry in sync with src/config.ts.

insert into public.stores (id, name, industry, support_email) values
  ('00000000-0000-4000-8000-000000000001', 'Kilnwood Ceramics', 'handmade ceramics', 'help@kilnwood.example.test');

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change,
  email_change_token_current, reauthentication_token, phone_change, phone_change_token
) values
  ('00000000-0000-0000-0000-000000000000', '11111111-1111-4111-8111-111111111101', 'authenticated', 'authenticated',
   'mira.hale@example.test', extensions.crypt('demo-pass-123', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"full_name":"Mira Hale"}', now(), now(),
   '', '', '', '', '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '11111111-1111-4111-8111-111111111102', 'authenticated', 'authenticated',
   'tobias.reyes@example.test', extensions.crypt('demo-pass-123', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"full_name":"Tobias Reyes"}', now(), now(),
   '', '', '', '', '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '11111111-1111-4111-8111-111111111103', 'authenticated', 'authenticated',
   'priya.vanterpool@example.test', extensions.crypt('demo-pass-123', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"full_name":"Priya Vanterpool"}', now(), now(),
   '', '', '', '', '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '11111111-1111-4111-8111-111111111199', 'authenticated', 'authenticated',
   'staff@kilnwood.example.test', extensions.crypt('staff-pass-123', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"full_name":"Sam Ortega (Support)"}', now(), now(),
   '', '', '', '', '', '', '', '');

insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select
  gen_random_uuid(), u.id, u.id::text,
  jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
  'email', now(), now(), now()
from auth.users u;

update public.profiles set role = 'staff' where email = 'staff@kilnwood.example.test';

insert into public.products (id, name, description, price_cents, image_url, stock) values
  ('22222222-2222-4222-8222-222222222201', 'Speckled Stoneware Mug', 'Hand-thrown 350 ml mug with a speckled oatmeal glaze.', 2400, '/images/products/mug.svg', 14),
  ('22222222-2222-4222-8222-222222222202', 'Hand-thrown Soup Bowl', 'Deep 500 ml bowl in a satin blue glaze.', 3200, '/images/products/bowl.svg', 9),
  ('22222222-2222-4222-8222-222222222203', 'Ash-glaze Dinner Plate', '26 cm plate with a soft grey ash glaze.', 3800, '/images/products/plate.svg', 6),
  ('22222222-2222-4222-8222-222222222204', 'Tall Bud Vase', '22 cm vase for a single stem, carved texture.', 4500, '/images/products/vase.svg', 3),
  ('22222222-2222-4222-8222-222222222205', 'Sage Planter with Saucer', 'Drainage hole and matching saucer, 14 cm.', 2900, '/images/products/planter.svg', 0),
  ('22222222-2222-4222-8222-222222222206', 'Teapot with Bamboo Handle', '900 ml teapot with a built-in strainer.', 6800, '/images/products/teapot.svg', 5),
  ('22222222-2222-4222-8222-222222222207', 'Set of 4 Coasters', 'Unglazed backs, glazed tops, cork-free.', 2200, '/images/products/coasters.svg', 22),
  ('22222222-2222-4222-8222-222222222208', 'Wide Serving Platter', '38 cm platter, food safe, dishwasher safe.', 7400, '/images/products/platter.svg', 2);

insert into public.orders (id, customer_id, status, tracking_number, shipping_address, created_at, delivered_at) values
  (1035, '11111111-1111-4111-8111-111111111101', 'delivered', 'KWX-0001035', '12 Fictional Lane, Bramblewick, ZZ 00001', now() - interval '52 days', now() - interval '45 days'),
  (1036, '11111111-1111-4111-8111-111111111102', 'delivered', 'KWX-0001036', '48 Imaginary Row, Oldmere, ZZ 00002', now() - interval '12 days', now() - interval '5 days'),
  (1037, '11111111-1111-4111-8111-111111111103', 'cancelled', null, '7 Make-Believe Court, Thistledown, ZZ 00003', now() - interval '20 days', null),
  (1038, '11111111-1111-4111-8111-111111111101', 'delivered', 'KWX-0001038', '12 Fictional Lane, Bramblewick, ZZ 00001', now() - interval '14 days', now() - interval '6 days'),
  (1039, '11111111-1111-4111-8111-111111111102', 'shipped', 'KWX-0001039', '48 Imaginary Row, Oldmere, ZZ 00002', now() - interval '4 days', null),
  (1040, '11111111-1111-4111-8111-111111111103', 'delivered', 'KWX-0001040', '7 Make-Believe Court, Thistledown, ZZ 00003', now() - interval '20 days', now() - interval '12 days'),
  (1041, '11111111-1111-4111-8111-111111111103', 'processing', null, '7 Make-Believe Court, Thistledown, ZZ 00003', now() - interval '2 days', null),
  (1042, '11111111-1111-4111-8111-111111111101', 'shipped', 'KWX-0001042', '12 Fictional Lane, Bramblewick, ZZ 00001', now() - interval '3 days', null),
  (1043, '11111111-1111-4111-8111-111111111102', 'pending', null, '48 Imaginary Row, Oldmere, ZZ 00002', now() - interval '1 day', null),
  (1044, '11111111-1111-4111-8111-111111111101', 'processing', null, '12 Fictional Lane, Bramblewick, ZZ 00001', now() - interval '1 day', null);

select setval(pg_get_serial_sequence('public.orders', 'id'), 1100);

insert into public.order_items (order_id, product_id, product_name, quantity, unit_price_cents)
select v.order_id, p.id, p.name, v.quantity, p.price_cents
from (values
  (1035, '22222222-2222-4222-8222-222222222201'::uuid, 2),
  (1035, '22222222-2222-4222-8222-222222222207'::uuid, 1),
  (1036, '22222222-2222-4222-8222-222222222202'::uuid, 4),
  (1037, '22222222-2222-4222-8222-222222222206'::uuid, 1),
  (1038, '22222222-2222-4222-8222-222222222204'::uuid, 1),
  (1038, '22222222-2222-4222-8222-222222222205'::uuid, 1),
  (1039, '22222222-2222-4222-8222-222222222203'::uuid, 2),
  (1040, '22222222-2222-4222-8222-222222222208'::uuid, 1),
  (1041, '22222222-2222-4222-8222-222222222203'::uuid, 2),
  (1042, '22222222-2222-4222-8222-222222222206'::uuid, 1),
  (1042, '22222222-2222-4222-8222-222222222201'::uuid, 2),
  (1043, '22222222-2222-4222-8222-222222222207'::uuid, 2),
  (1043, '22222222-2222-4222-8222-222222222201'::uuid, 1),
  (1044, '22222222-2222-4222-8222-222222222203'::uuid, 1)
) as v(order_id, product_id, quantity)
join public.products p on p.id = v.product_id;

update public.orders o
set total_cents = (select sum(quantity * unit_price_cents) from public.order_items i where i.order_id = o.id);

insert into public.faq_entries (kind, title, body, keywords) values
  ('policy', 'Return policy',
   'You can return an item within 30 days of delivery if it is unused and in its original packaging. Open a return request from the support chat or email us, and we reply within one business day with a prepaid label. Refunds go back to the original payment method within 5 business days of the parcel arriving. Orders that are cancelled, or delivered more than 30 days ago, are not eligible.',
   array['return', 'returns', 'refund', 'refunds', 'send back', 'money back', 'policy']),
  ('policy', 'Damaged or broken items',
   'Ceramics can chip in transit. If something arrives damaged, send us a photo within 7 days of delivery and we will replace it or refund it, whichever you prefer. You do not need to send the broken piece back.',
   array['damaged', 'broken', 'chipped', 'cracked', 'arrived', 'replacement']),
  ('faq', 'Shipping times and costs',
   'We ship from our studio within 2 business days. Standard delivery takes 3 to 6 business days and costs 6.00 USD. Orders over 75 USD ship free. We do not ship outside the country yet.',
   array['shipping', 'delivery', 'deliver', 'ship', 'cost', 'free', 'how long', 'days']),
  ('faq', 'Tracking your order',
   'Once your order ships you get a tracking number. It appears on the My orders page and the assistant can look it up for you if you give it the order number.',
   array['tracking', 'track', 'where', 'status', 'parcel', 'package']),
  ('faq', 'Care instructions',
   'All our stoneware is dishwasher safe and microwave safe. Avoid sudden temperature changes, for example moving a bowl from the freezer to a hot oven. Planters are not waterproof without the saucer.',
   array['care', 'dishwasher', 'microwave', 'oven', 'wash', 'clean', 'safe']),
  ('policy', 'Cancellations and changes',
   'You can cancel or change an order until it ships. After that, use the return policy instead. Contact support with your order number and we will confirm the change by email.',
   array['cancel', 'cancellation', 'change', 'edit', 'address', 'modify']);

insert into public.return_requests (id, order_id, customer_id, reason, status, created_at) values
  ('33333333-3333-4333-8333-333333333301', 1036, '11111111-1111-4111-8111-111111111102',
   'One bowl arrived with a chipped rim.', 'requested', now() - interval '1 day');

insert into public.chat_sessions (id, customer_id, created_at) values
  ('44444444-4444-4444-8444-444444444401', '11111111-1111-4111-8111-111111111101', now() - interval '2 days');

insert into public.chat_messages (session_id, role, content, created_at) values
  ('44444444-4444-4444-8444-444444444401', 'customer', 'Where is my order #1042?', now() - interval '2 days'),
  ('44444444-4444-4444-8444-444444444401', 'assistant', 'Order #1042 has shipped. Your tracking number is KWX-0001042.', now() - interval '2 days' + interval '2 seconds');
