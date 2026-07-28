-- ============================================================
-- seed.sql — sample hosts + events
-- ============================================================
-- This file is run by `supabase db reset` after migrations.
-- We bypass auth.users by inserting directly into profiles.

insert into public.profiles (id, full_name, phone, role, onboarded_at)
values
  ('11111111-1111-1111-1111-111111111111', 'Rashida Begum', '+8801711000001', 'host', now()),
  ('22222222-2222-2222-2222-222222222222', 'Karim Hossain', '+8801711000002', 'host', now()),
  ('33333333-3333-3333-3333-333333333333', 'Anwar Khan', '+8801711000003', 'host', now()),
  ('44444444-4444-4444-4444-444444444444', 'Selina Akter', '+8801711000004', 'host', now()),
  ('55555555-5555-5555-5555-555555555555', 'Faruk Ahmed', '+8801711000005', 'host', now()),
  ('66666666-6666-6666-6666-666666666666', 'Mina Akter', '+8801711000006', 'host', now())
on conflict (id) do nothing;

insert into public.host_profiles (id, profile_id, bio, payout_bank_name, payout_account_holder, payout_account_masked, payout_status)
values
  ('aaaaaaaa-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'Third-generation organic rice farmer in Tangail.', 'DBBL', 'Rashida Begum', '4321', 'pending'),
  ('aaaaaaaa-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', 'Restorer of vintage Toyota F-series trucks.', 'EBL', 'Karim Hossain', '8821', 'pending'),
  ('aaaaaaaa-3333-3333-3333-333333333333', '33333333-3333-3333-3333-333333333333', 'Master jute weaver — 22 years experience.', 'BRAC', 'Anwar Khan', '0098', 'pending'),
  ('aaaaaaaa-4444-4444-4444-444444444444', '44444444-4444-4444-4444-444444444444', 'Carpentry and bamboo construction.', 'IFIC', 'Selina Akter', '5512', 'pending'),
  ('aaaaaaaa-5555-5555-5555-555555555555', '55555555-5555-5555-5555-555555555555', 'Ayurvedic massage and herbal cooking.', 'City Bank', 'Faruk Ahmed', '7733', 'pending'),
  ('aaaaaaaa-6666-6666-6666-666666666666', '66666666-6666-6666-6666-666666666666', 'Spice-route cook and pickle maker.', 'Dutch-Bangla', 'Mina Akter', '2468', 'pending')
on conflict do nothing;

insert into public.events (id, host_id, title, description, category, region, full_address, lat, lng, target_group, capacity, price_cents, price_mode, provided_items, bring_items, status)
values
  ('e1111111-1111-1111-1111-111111111111', 'aaaaaaaa-1111-1111-1111-111111111111', '3-Day Organic Paddy Farming & Countryside Stay', 'Live with a farmer family, plant rice seedlings, learn traditional methods, and eat what you harvest.', 'Farming', 'Tangail', 'Village: Kamalbari, Union: Balla, Upazila: Modhupur, Tangail', 24.6, 90.0, 'Solo', 4, 1500000, 'per_person', array['All meals','Bedding','Tools'], array['Boots','Hat'], 'published'),
  ('e2222222-2222-2222-2222-222222222222', 'aaaaaaaa-2222-2222-2222-222222222222', 'Vintage Toyota Restoration Workshop', 'Strip down and reassemble a 1970s Toyota Land Cruiser. Bring grease and patience.', 'Automotive', 'Gazipur', 'Plot 12, BSCIC Industrial Area, Gazipur Sadar', 24.0, 90.4, 'Friends', 3, 2500000, 'per_person', array['Tools','Lunch','Manual'], array['Work clothes','Closed shoes'], 'published'),
  ('e3333333-3333-3333-3333-333333333333', 'aaaaaaaa-3333-3333-3333-333333333333', 'Handloom Jute Weaving — 2 Days', 'Weave your own jute rug on a traditional pit loom in Old Dhaka.', 'Crafting', 'Old Dhaka', 'House 14, Lane 3, Tantibazar, Old Dhaka', 23.7, 90.4, 'Solo', 2, 900000, 'per_person', array['Loom access','Yarn','Tea'], array['Comfortable clothes'], 'published'),
  ('e4444444-4444-4444-4444-444444444444', 'aaaaaaaa-4444-4444-4444-444444444444', 'Bamboo Chicken Coop Build', 'Build a coop for 12 chickens over a weekend. Includes chicks and starter feed.', 'Home & Maintenance', 'Sylhet', 'Village: Tearpur, Union: Jaintapur, Sylhet', 25.1, 92.0, 'Family', 6, 1800000, 'per_group', array['Materials','Chicks','Feed'], array['Gloves','Sun protection'], 'published'),
  ('e5555555-5555-5555-5555-555555555555', 'aaaaaaaa-5555-5555-5555-555555555555', 'Herbal Steam & Ayurvedic Massage Retreat', 'Full-day wellness retreat with locally-grown herbs and oils.', 'Wellness', 'Bandarban', 'Hill Tract Resort, Bandarban Sadar', 22.2, 92.2, 'Couples', 4, 3500000, 'per_person', array['Towels','Herbal oils','Lunch'], array['Swimwear'], 'published'),
  ('e6666666-6666-6666-6666-666666666666', 'aaaaaaaa-6666-6666-6666-666666666666', 'Spice-Route Cooking & Pickling', 'Cook a 5-course Bengali meal and jar your own pickles to take home.', 'Culinary', 'Khulna', 'House 7, Batiaghata, Khulna', 22.8, 89.5, 'Friends', 5, 1200000, 'per_person', array['Ingredients','Apron','Jars'], array['Containers'], 'published')
on conflict (id) do nothing;

insert into public.event_availability (event_id, start_date, end_date, is_open_range)
values
  ('e1111111-1111-1111-1111-111111111111', '2026-08-01', '2026-12-31', true),
  ('e2222222-2222-2222-2222-222222222222', '2026-09-05', '2026-09-07', false),
  ('e3333333-3333-3333-3333-333333333333', '2026-08-15', '2026-12-31', true),
  ('e4444444-4444-4444-4444-444444444444', '2026-10-10', '2026-10-12', false),
  ('e5555555-5555-5555-5555-555555555555', '2026-08-01', '2026-11-30', true),
  ('e6666666-6666-6666-6666-666666666666', '2026-08-20', '2026-12-31', true);
