
-- Drop existing triggers to avoid them running during bulk insert
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

DO $$
DECLARE
  u1 uuid := gen_random_uuid();
  u2 uuid := gen_random_uuid();
  u3 uuid := gen_random_uuid();
  u4 uuid := gen_random_uuid();
  u5 uuid := gen_random_uuid();
  u6 uuid := gen_random_uuid();
  u7 uuid := gen_random_uuid();
  u8 uuid := gen_random_uuid();
  u9 uuid := gen_random_uuid();
  u10 uuid := gen_random_uuid();
  u11 uuid := gen_random_uuid();
  u12 uuid := gen_random_uuid();
  u13 uuid := gen_random_uuid();
  u14 uuid := gen_random_uuid();
  u15 uuid := gen_random_uuid();
  u16 uuid := gen_random_uuid();
  u17 uuid := gen_random_uuid();
  u18 uuid := gen_random_uuid();
  u19 uuid := gen_random_uuid();
  u20 uuid := gen_random_uuid();
  u21 uuid := gen_random_uuid();
  u22 uuid := gen_random_uuid();
  u23 uuid := gen_random_uuid();
  u24 uuid := gen_random_uuid();
  u25 uuid := gen_random_uuid();
  u26 uuid := gen_random_uuid();
  u27 uuid := gen_random_uuid();
  u28 uuid := gen_random_uuid();
  u29 uuid := gen_random_uuid();
  u30 uuid := gen_random_uuid();
  u31 uuid := gen_random_uuid();
  u32 uuid := gen_random_uuid();
  u33 uuid := gen_random_uuid();
  u34 uuid := gen_random_uuid();
  u35 uuid := gen_random_uuid();
  u36 uuid := gen_random_uuid();
  u37 uuid := gen_random_uuid();
  u38 uuid := gen_random_uuid();
  u39 uuid := gen_random_uuid();
  u40 uuid := gen_random_uuid();
  u41 uuid := gen_random_uuid();
  u42 uuid := gen_random_uuid();
  u43 uuid := gen_random_uuid();
  u44 uuid := gen_random_uuid();
  u45 uuid := gen_random_uuid();
  u46 uuid := gen_random_uuid();
  u47 uuid := gen_random_uuid();
BEGIN

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u1, 'authenticated', 'authenticated', 'arjun.yadav1@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Arjun Yadav","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u2, 'authenticated', 'authenticated', 'swati.kaur2@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Swati Kaur","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u3, 'authenticated', 'authenticated', 'diya.bhat3@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Diya Bhat","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u4, 'authenticated', 'authenticated', 'pankaj.bose4@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Pankaj Bose","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u5, 'authenticated', 'authenticated', 'kunal.iyer5@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Kunal Iyer","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u6, 'authenticated', 'authenticated', 'kunal.dubey6@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Kunal Dubey","role":"alumni"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u7, 'authenticated', 'authenticated', 'rahul.kumar7@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Rahul Kumar","role":"mentor"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u8, 'authenticated', 'authenticated', 'pankaj.iyer8@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Pankaj Iyer","role":"mentor"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u9, 'authenticated', 'authenticated', 'krishna.mehta9@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Krishna Mehta","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u10, 'authenticated', 'authenticated', 'karan.pillai10@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Karan Pillai","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u11, 'authenticated', 'authenticated', 'vikram.nair11@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Vikram Nair","role":"mentor"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u12, 'authenticated', 'authenticated', 'simran.kumar12@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Simran Kumar","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u13, 'authenticated', 'authenticated', 'aditya.nair13@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Aditya Nair","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u14, 'authenticated', 'authenticated', 'ishita.reddy14@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Ishita Reddy","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u15, 'authenticated', 'authenticated', 'sai.jain15@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Sai Jain","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u16, 'authenticated', 'authenticated', 'reyansh.dubey16@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Reyansh Dubey","role":"alumni"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u17, 'authenticated', 'authenticated', 'sneha.desai17@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Sneha Desai","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u18, 'authenticated', 'authenticated', 'vihaan.bhat18@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Vihaan Bhat","role":"alumni"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u19, 'authenticated', 'authenticated', 'rahul.das19@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Rahul Das","role":"alumni"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u20, 'authenticated', 'authenticated', 'kunal.kaur20@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Kunal Kaur","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u21, 'authenticated', 'authenticated', 'geeta.kaur21@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Geeta Kaur","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u22, 'authenticated', 'authenticated', 'riya.sharma22@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Riya Sharma","role":"alumni"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u23, 'authenticated', 'authenticated', 'pooja.ahuja23@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Pooja Ahuja","role":"alumni"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u24, 'authenticated', 'authenticated', 'ayaan.pillai24@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Ayaan Pillai","role":"alumni"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u25, 'authenticated', 'authenticated', 'amit.mehta25@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Amit Mehta","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u26, 'authenticated', 'authenticated', 'varun.singh26@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Varun Singh","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u27, 'authenticated', 'authenticated', 'akash.mishra27@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Akash Mishra","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u28, 'authenticated', 'authenticated', 'ananya.shah28@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Ananya Shah","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u29, 'authenticated', 'authenticated', 'diya.pillai29@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Diya Pillai","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u30, 'authenticated', 'authenticated', 'ayaan.verma30@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Ayaan Verma","role":"alumni"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u31, 'authenticated', 'authenticated', 'diya.bose31@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Diya Bose","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u32, 'authenticated', 'authenticated', 'saanvi.kumar32@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Saanvi Kumar","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u33, 'authenticated', 'authenticated', 'tanvi.nair33@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Tanvi Nair","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u34, 'authenticated', 'authenticated', 'aarohi.tiwari34@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Aarohi Tiwari","role":"mentor"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u35, 'authenticated', 'authenticated', 'aarav.thakur35@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Aarav Thakur","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u36, 'authenticated', 'authenticated', 'ishaan.reddy36@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Ishaan Reddy","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u37, 'authenticated', 'authenticated', 'ishita.jain37@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Ishita Jain","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u38, 'authenticated', 'authenticated', 'ayaan.nair38@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Ayaan Nair","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u39, 'authenticated', 'authenticated', 'saanvi.iyer39@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Saanvi Iyer","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u40, 'authenticated', 'authenticated', 'manish.mishra40@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Manish Mishra","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u41, 'authenticated', 'authenticated', 'riya.chauhan41@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Riya Chauhan","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u42, 'authenticated', 'authenticated', 'vikram.ahuja42@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Vikram Ahuja","role":"alumni"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u43, 'authenticated', 'authenticated', 'diya.iyer43@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Diya Iyer","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u44, 'authenticated', 'authenticated', 'suresh.joshi44@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Suresh Joshi","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u45, 'authenticated', 'authenticated', 'shaurya.sharma45@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Shaurya Sharma","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u46, 'authenticated', 'authenticated', 'pankaj.desai46@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Pankaj Desai","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  VALUES ('00000000-0000-0000-0000-000000000000', u47, 'authenticated', 'authenticated', 'ravi.jain47@lpu.in', crypt('Password123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Ravi Jain","role":"student"}', now(), now(), '', '', '', '');

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u1, 'ananya.yadav1@lpu.in', 'Ananya Yadav', 'student', true, 'Passionate student from LPU specialized in Information Technology. Always eager to learn new technologies and connect with like-minded individuals.', '2026', 'Information Technology', ARRAY['Docker','Python','Next.js','SQL']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u2, 'ravi.das2@lpu.in', 'Ravi Das', 'student', true, 'Passionate student from LPU specialized in Electronics and Communication. Always eager to learn new technologies and connect with like-minded individuals.', '2027', 'Electronics and Communication', ARRAY['Docker','Spring Boot','Angular','Java','C++','GraphQL']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u3, 'ananya.iyer3@lpu.in', 'Ananya Iyer', 'student', true, 'Passionate student from LPU specialized in Electronics and Communication. Always eager to learn new technologies and connect with like-minded individuals.', '2023', 'Electronics and Communication', ARRAY['Spring Boot','Node.js','MongoDB','C++','Machine Learning']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u4, 'amit.joshi4@lpu.in', 'Amit Joshi', 'student', true, 'Passionate student from LPU specialized in Data Science. Always eager to learn new technologies and connect with like-minded individuals.', '2025', 'Data Science', ARRAY['Spring Boot','React','GCP','AWS']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u5, 'gaurav.chauhan5@lpu.in', 'Gaurav Chauhan', 'student', true, 'Passionate student from LPU specialized in Software Engineering. Always eager to learn new technologies and connect with like-minded individuals.', '2026', 'Software Engineering', ARRAY['Machine Learning','GraphQL','Vue.js','Django']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u6, 'akash.sharma6@lpu.in', 'Akash Sharma', 'student', true, 'Passionate student from LPU specialized in Artificial Intelligence. Always eager to learn new technologies and connect with like-minded individuals.', '2025', 'Artificial Intelligence', ARRAY['React','Node.js','MongoDB']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u7, 'shruti.mehta7@lpu.in', 'Shruti Mehta', 'alumni', true, 'Passionate alumni from LPU specialized in Software Engineering. Always eager to learn new technologies and connect with like-minded individuals.', '2027', 'Software Engineering', ARRAY['Azure','React Native','Docker','PostgreSQL']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u8, 'sanjay.reddy8@lpu.in', 'Sanjay Reddy', 'alumni', true, 'Passionate alumni from LPU specialized in Information Technology. Always eager to learn new technologies and connect with like-minded individuals.', '2023', 'Information Technology', ARRAY['Docker','Go','C++','Python']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u9, 'ananya.shah9@lpu.in', 'Ananya Shah', 'student', true, 'Passionate student from LPU specialized in Electronics and Communication. Always eager to learn new technologies and connect with like-minded individuals.', '2027', 'Electronics and Communication', ARRAY['C++','Machine Learning','Redis','TensorFlow']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u10, 'simran.mehta10@lpu.in', 'Simran Mehta', 'alumni', true, 'Passionate alumni from LPU specialized in Artificial Intelligence. Always eager to learn new technologies and connect with like-minded individuals.', '2025', 'Artificial Intelligence', ARRAY['React','Vue.js','Node.js','Flutter']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u11, 'ritu.kaur11@lpu.in', 'Ritu Kaur', 'student', true, 'Passionate student from LPU specialized in Data Science. Always eager to learn new technologies and connect with like-minded individuals.', '2026', 'Data Science', ARRAY['GCP','Data Science','AWS']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u12, 'amit.iyer12@lpu.in', 'Amit Iyer', 'student', true, 'Passionate student from LPU specialized in Software Engineering. Always eager to learn new technologies and connect with like-minded individuals.', '2025', 'Software Engineering', ARRAY['React Native','Kubernetes','Azure','React']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u13, 'nikhil.bhat13@lpu.in', 'Nikhil Bhat', 'mentor', true, 'Passionate mentor from LPU specialized in Electronics and Communication. Always eager to learn new technologies and connect with like-minded individuals.', '2027', 'Electronics and Communication', ARRAY['Next.js','Machine Learning','Python','Django','TensorFlow','Node.js']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u14, 'sneha.kumar14@lpu.in', 'Sneha Kumar', 'student', true, 'Passionate student from LPU specialized in Computer Science. Always eager to learn new technologies and connect with like-minded individuals.', '2027', 'Computer Science', ARRAY['AWS','React','Docker','GraphQL','Node.js']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u15, 'saanvi.verma15@lpu.in', 'Saanvi Verma', 'student', true, 'Passionate student from LPU specialized in Artificial Intelligence. Always eager to learn new technologies and connect with like-minded individuals.', '2024', 'Artificial Intelligence', ARRAY['Data Science','TensorFlow','React Native']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u16, 'rahul.bose16@lpu.in', 'Rahul Bose', 'student', true, 'Passionate student from LPU specialized in Artificial Intelligence. Always eager to learn new technologies and connect with like-minded individuals.', '2027', 'Artificial Intelligence', ARRAY['Next.js','Redis','AWS','GraphQL']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u17, 'kunal.joshi17@lpu.in', 'Kunal Joshi', 'alumni', true, 'Passionate alumni from LPU specialized in Data Science. Always eager to learn new technologies and connect with like-minded individuals.', '2027', 'Data Science', ARRAY['Java','Docker','Kubernetes','React','GraphQL']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u18, 'vikram.singh18@lpu.in', 'Vikram Singh', 'mentor', true, 'Passionate mentor from LPU specialized in Information Technology. Always eager to learn new technologies and connect with like-minded individuals.', '2027', 'Information Technology', ARRAY['React','Machine Learning','Azure','Java']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u19, 'vikram.rao19@lpu.in', 'Vikram Rao', 'alumni', true, 'Passionate alumni from LPU specialized in Electronics and Communication. Always eager to learn new technologies and connect with like-minded individuals.', '2026', 'Electronics and Communication', ARRAY['Angular','Next.js','SQL','React Native','GraphQL','Flutter']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u20, 'krishna.thakur20@lpu.in', 'Krishna Thakur', 'student', true, 'Passionate student from LPU specialized in Information Technology. Always eager to learn new technologies and connect with like-minded individuals.', '2026', 'Information Technology', ARRAY['PyTorch','PostgreSQL','Django','Python']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u21, 'sneha.desai21@lpu.in', 'Sneha Desai', 'student', true, 'Passionate student from LPU specialized in Data Science. Always eager to learn new technologies and connect with like-minded individuals.', '2026', 'Data Science', ARRAY['Kubernetes','Docker','Spring Boot','Azure','React']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u22, 'pankaj.shah22@lpu.in', 'Pankaj Shah', 'mentor', true, 'Passionate mentor from LPU specialized in Software Engineering. Always eager to learn new technologies and connect with like-minded individuals.', '2026', 'Software Engineering', ARRAY['React','Spring Boot','Angular']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u23, 'gaurav.bose23@lpu.in', 'Gaurav Bose', 'student', true, 'Passionate student from LPU specialized in Electronics and Communication. Always eager to learn new technologies and connect with like-minded individuals.', '2025', 'Electronics and Communication', ARRAY['AWS','C++','Go','Angular','React','Redis']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u24, 'ritu.pandey24@lpu.in', 'Ritu Pandey', 'mentor', true, 'Passionate mentor from LPU specialized in Computer Science. Always eager to learn new technologies and connect with like-minded individuals.', '2027', 'Computer Science', ARRAY['Go','AWS','Django','SQL','C++','Angular']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u25, 'shaurya.bose25@lpu.in', 'Shaurya Bose', 'student', true, 'Passionate student from LPU specialized in Data Science. Always eager to learn new technologies and connect with like-minded individuals.', '2027', 'Data Science', ARRAY['Data Science','SQL','Redis','Machine Learning','Java']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u26, 'deepak.pandey26@lpu.in', 'Deepak Pandey', 'mentor', true, 'Passionate mentor from LPU specialized in Computer Science. Always eager to learn new technologies and connect with like-minded individuals.', '2026', 'Computer Science', ARRAY['Go','React Native','MongoDB']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u27, 'nikhil.yadav27@lpu.in', 'Nikhil Yadav', 'alumni', true, 'Passionate alumni from LPU specialized in Data Science. Always eager to learn new technologies and connect with like-minded individuals.', '2024', 'Data Science', ARRAY['React','Node.js','TensorFlow','C++','Python','Spring Boot']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u28, 'vikram.pandey28@lpu.in', 'Vikram Pandey', 'alumni', true, 'Passionate alumni from LPU specialized in Software Engineering. Always eager to learn new technologies and connect with like-minded individuals.', '2025', 'Software Engineering', ARRAY['React','Next.js','GCP','Java']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u29, 'rahul.thakur29@lpu.in', 'Rahul Thakur', 'mentor', true, 'Passionate mentor from LPU specialized in Information Technology. Always eager to learn new technologies and connect with like-minded individuals.', '2025', 'Information Technology', ARRAY['GraphQL','Node.js','Flutter','AWS','Machine Learning','React Native']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u30, 'varun.verma30@lpu.in', 'Varun Verma', 'alumni', true, 'Passionate alumni from LPU specialized in Electronics and Communication. Always eager to learn new technologies and connect with like-minded individuals.', '2024', 'Electronics and Communication', ARRAY['Java','Vue.js','Data Science','Machine Learning','Django','Redis']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u31, 'sai.mehta31@lpu.in', 'Sai Mehta', 'student', true, 'Passionate student from LPU specialized in Software Engineering. Always eager to learn new technologies and connect with like-minded individuals.', '2025', 'Software Engineering', ARRAY['Machine Learning','Kubernetes','Docker','React']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u32, 'kunal.shah32@lpu.in', 'Kunal Shah', 'alumni', true, 'Passionate alumni from LPU specialized in Data Science. Always eager to learn new technologies and connect with like-minded individuals.', '2023', 'Data Science', ARRAY['Go','React','Next.js','PostgreSQL','Spring Boot']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u33, 'aarohi.jain33@lpu.in', 'Aarohi Jain', 'mentor', true, 'Passionate mentor from LPU specialized in Electronics and Communication. Always eager to learn new technologies and connect with like-minded individuals.', '2023', 'Electronics and Communication', ARRAY['Angular','GCP','Kubernetes','Docker']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u34, 'neha.chauhan34@lpu.in', 'Neha Chauhan', 'student', true, 'Passionate student from LPU specialized in Computer Science. Always eager to learn new technologies and connect with like-minded individuals.', '2026', 'Computer Science', ARRAY['Docker','Angular','AWS','TensorFlow','React']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u35, 'rohan.kumar35@lpu.in', 'Rohan Kumar', 'student', true, 'Passionate student from LPU specialized in Electronics and Communication. Always eager to learn new technologies and connect with like-minded individuals.', '2023', 'Electronics and Communication', ARRAY['Data Science','React','C++','Node.js','AWS']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u36, 'gaurav.kapoor36@lpu.in', 'Gaurav Kapoor', 'student', true, 'Passionate student from LPU specialized in Computer Science. Always eager to learn new technologies and connect with like-minded individuals.', '2023', 'Computer Science', ARRAY['React','Node.js','Vue.js','TensorFlow','Docker','Java']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u37, 'rohan.kumar37@lpu.in', 'Rohan Kumar', 'student', true, 'Passionate student from LPU specialized in Artificial Intelligence. Always eager to learn new technologies and connect with like-minded individuals.', '2023', 'Artificial Intelligence', ARRAY['Node.js','C++','Django','Next.js','Go','Python']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u38, 'rohan.rao38@lpu.in', 'Rohan Rao', 'student', true, 'Passionate student from LPU specialized in Artificial Intelligence. Always eager to learn new technologies and connect with like-minded individuals.', '2024', 'Artificial Intelligence', ARRAY['Docker','Python','AWS']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u39, 'reyansh.chauhan39@lpu.in', 'Reyansh Chauhan', 'student', true, 'Passionate student from LPU specialized in Data Science. Always eager to learn new technologies and connect with like-minded individuals.', '2023', 'Data Science', ARRAY['Spring Boot','Flutter','Redis','SQL']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u40, 'varun.mishra40@lpu.in', 'Varun Mishra', 'alumni', true, 'Passionate alumni from LPU specialized in Artificial Intelligence. Always eager to learn new technologies and connect with like-minded individuals.', '2024', 'Artificial Intelligence', ARRAY['Azure','React Native','GraphQL','Angular','C++','Go']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u41, 'kunal.verma41@lpu.in', 'Kunal Verma', 'alumni', true, 'Passionate alumni from LPU specialized in Electronics and Communication. Always eager to learn new technologies and connect with like-minded individuals.', '2025', 'Electronics and Communication', ARRAY['React Native','React','MongoDB']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u42, 'saanvi.kaur42@lpu.in', 'Saanvi Kaur', 'student', true, 'Passionate student from LPU specialized in Information Technology. Always eager to learn new technologies and connect with like-minded individuals.', '2026', 'Information Technology', ARRAY['Redis','PostgreSQL','Vue.js']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u43, 'rohan.tiwari43@lpu.in', 'Rohan Tiwari', 'student', true, 'Passionate student from LPU specialized in Data Science. Always eager to learn new technologies and connect with like-minded individuals.', '2026', 'Data Science', ARRAY['MongoDB','Angular','Redis','Go','React Native','AWS']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u44, 'ritu.iyer44@lpu.in', 'Ritu Iyer', 'alumni', true, 'Passionate alumni from LPU specialized in Information Technology. Always eager to learn new technologies and connect with like-minded individuals.', '2023', 'Information Technology', ARRAY['Azure','Java','React','Node.js']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u45, 'geeta.reddy45@lpu.in', 'Geeta Reddy', 'student', true, 'Passionate student from LPU specialized in Information Technology. Always eager to learn new technologies and connect with like-minded individuals.', '2026', 'Information Technology', ARRAY['React Native','React','GraphQL','PostgreSQL','Node.js','Redis']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u46, 'ishaan.patel46@lpu.in', 'Ishaan Patel', 'student', true, 'Passionate student from LPU specialized in Information Technology. Always eager to learn new technologies and connect with like-minded individuals.', '2023', 'Information Technology', ARRAY['GCP','Java','Kubernetes','Go','Redis','Angular']);

  INSERT INTO public.users (id, email, name, role, is_profile_complete, bio, year, branch, skills)
  VALUES (u47, 'ayaan.kumar47@lpu.in', 'Ayaan Kumar', 'student', true, 'Passionate student from LPU specialized in Artificial Intelligence. Always eager to learn new technologies and connect with like-minded individuals.', '2026', 'Artificial Intelligence', ARRAY['Go','GraphQL','React','React Native']);

  INSERT INTO public.referrals (posted_by, company, role, description, type, location, skills, is_active)
  VALUES (u10, 'Google', 'Product Manager', 'We are hiring a Product Manager at Google in Bangalore, KA. Looking for passionate individuals with strong problem-solving skills. Please apply if your skills match.', 'contract', 'Bangalore, KA', ARRAY['Python','Go','Docker'], true);

  INSERT INTO public.referrals (posted_by, company, role, description, type, location, skills, is_active)
  VALUES (u7, 'Google', 'SDE-1', 'We are hiring a SDE-1 at Google in Gurugram, HR. Looking for passionate individuals with strong problem-solving skills. Please apply if your skills match.', 'contract', 'Gurugram, HR', ARRAY['Redis','Java'], true);

  INSERT INTO public.referrals (posted_by, company, role, description, type, location, skills, is_active)
  VALUES (u15, 'Wipro', 'Data Scientist', 'We are hiring a Data Scientist at Wipro in Chennai, TN. Looking for passionate individuals with strong problem-solving skills. Please apply if your skills match.', 'contract', 'Chennai, TN', ARRAY['Machine Learning','React','GraphQL','Docker'], true);

  INSERT INTO public.referrals (posted_by, company, role, description, type, location, skills, is_active)
  VALUES (u5, 'Google', 'SDE-1', 'We are hiring a SDE-1 at Google in Remote (India). Looking for passionate individuals with strong problem-solving skills. Please apply if your skills match.', 'part-time', 'Remote (India)', ARRAY['Redis','Django','AWS','GraphQL'], true);

  INSERT INTO public.referrals (posted_by, company, role, description, type, location, skills, is_active)
  VALUES (u13, 'Flipkart', 'SDE-2', 'We are hiring a SDE-2 at Flipkart in Gurugram, HR. Looking for passionate individuals with strong problem-solving skills. Please apply if your skills match.', 'full-time', 'Gurugram, HR', ARRAY['C++','Node.js','React Native'], true);

  INSERT INTO public.referrals (posted_by, company, role, description, type, location, skills, is_active)
  VALUES (u14, 'Flipkart', 'SDE-2', 'We are hiring a SDE-2 at Flipkart in Bangalore, KA. Looking for passionate individuals with strong problem-solving skills. Please apply if your skills match.', 'full-time', 'Bangalore, KA', ARRAY['Kubernetes','TensorFlow','AWS','GraphQL'], true);

  INSERT INTO public.referrals (posted_by, company, role, description, type, location, skills, is_active)
  VALUES (u7, 'Google', 'Frontend Engineer', 'We are hiring a Frontend Engineer at Google in Remote (India). Looking for passionate individuals with strong problem-solving skills. Please apply if your skills match.', 'contract', 'Remote (India)', ARRAY['PostgreSQL','SQL','Go'], true);

  INSERT INTO public.referrals (posted_by, company, role, description, type, location, skills, is_active)
  VALUES (u13, 'Infosys', 'Full Stack Developer', 'We are hiring a Full Stack Developer at Infosys in Remote (India). Looking for passionate individuals with strong problem-solving skills. Please apply if your skills match.', 'full-time', 'Remote (India)', ARRAY['Data Science','Docker','Kubernetes'], true);

  INSERT INTO public.referrals (posted_by, company, role, description, type, location, skills, is_active)
  VALUES (u9, 'TCS', 'DevOps Engineer', 'We are hiring a DevOps Engineer at TCS in Pune, MH. Looking for passionate individuals with strong problem-solving skills. Please apply if your skills match.', 'contract', 'Pune, MH', ARRAY['React','Node.js'], true);

  INSERT INTO public.referrals (posted_by, company, role, description, type, location, skills, is_active)
  VALUES (u11, 'Wipro', 'Full Stack Developer', 'We are hiring a Full Stack Developer at Wipro in Gurugram, HR. Looking for passionate individuals with strong problem-solving skills. Please apply if your skills match.', 'contract', 'Gurugram, HR', ARRAY['Python','GCP','React Native'], true);

  INSERT INTO public.referrals (posted_by, company, role, description, type, location, skills, is_active)
  VALUES (u4, 'Flipkart', 'Product Manager', 'We are hiring a Product Manager at Flipkart in Bangalore, KA. Looking for passionate individuals with strong problem-solving skills. Please apply if your skills match.', 'contract', 'Bangalore, KA', ARRAY['AWS','React','Flutter'], true);

  INSERT INTO public.referrals (posted_by, company, role, description, type, location, skills, is_active)
  VALUES (u14, 'Paytm', 'Data Scientist', 'We are hiring a Data Scientist at Paytm in Pune, MH. Looking for passionate individuals with strong problem-solving skills. Please apply if your skills match.', 'part-time', 'Pune, MH', ARRAY['GCP','Data Science','Django'], true);

END $$;

-- Recreate trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.users (id, email, name, role)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'name',
    COALESCE(new.raw_user_meta_data->>'role', 'student')
  );
  RETURN new;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
