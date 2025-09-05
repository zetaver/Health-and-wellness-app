-- Health & Wellness App Seed Data

-- Insert business categories
INSERT INTO business_categories (id, name, slug, description, icon_name, sort_order) VALUES
(uuid_generate_v4(), 'Gyms & Fitness', 'gyms', 'Fitness centers, gyms, and training facilities', 'FitnessCenter', 1),
(uuid_generate_v4(), 'Nutritionists', 'nutrition', 'Registered dietitians and nutrition specialists', 'Restaurant', 2),
(uuid_generate_v4(), 'Yoga Studios', 'yoga', 'Yoga classes and meditation centers', 'SelfImprovement', 3),
(uuid_generate_v4(), 'Mental Health', 'mental-health', 'Therapists, counselors, and mental health professionals', 'Psychology', 4),
(uuid_generate_v4(), 'Physiotherapy', 'physiotherapy', 'Physical therapy and rehabilitation services', 'Healing', 5),
(uuid_generate_v4(), 'Pharmacies', 'pharmacies', 'Local pharmacies and medication services', 'LocalPharmacy', 6),
(uuid_generate_v4(), 'Alternative Medicine', 'alternative', 'Acupuncture, massage therapy, and holistic treatments', 'Spa', 7);

-- Get category IDs for use in business inserts
DO $$
DECLARE
    gym_cat_id UUID;
    nutrition_cat_id UUID;
    yoga_cat_id UUID;
    mental_cat_id UUID;
    physio_cat_id UUID;
    pharmacy_cat_id UUID;
    alt_med_cat_id UUID;
BEGIN
    -- Get category IDs
    SELECT id INTO gym_cat_id FROM business_categories WHERE slug = 'gyms';
    SELECT id INTO nutrition_cat_id FROM business_categories WHERE slug = 'nutrition';
    SELECT id INTO yoga_cat_id FROM business_categories WHERE slug = 'yoga';
    SELECT id INTO mental_cat_id FROM business_categories WHERE slug = 'mental-health';
    SELECT id INTO physio_cat_id FROM business_categories WHERE slug = 'physiotherapy';
    SELECT id INTO pharmacy_cat_id FROM business_categories WHERE slug = 'pharmacies';
    SELECT id INTO alt_med_cat_id FROM business_categories WHERE slug = 'alternative';

    -- Insert sample businesses
    INSERT INTO businesses (category_id, name, description, phone, email, website_url, address_line1, city, postcode, latitude, longitude, operating_hours, rating, total_reviews, verified, amenities, specialties) VALUES
    
    -- Gyms & Fitness
    (gym_cat_id, 'PureGym London Holborn', 'Modern 24/7 gym with state-of-the-art equipment and group classes', '+44 344 477 0005', 'holborn@puregym.com', 'https://www.puregym.com', '120 High Holborn', 'London', 'WC1V 6JS', 51.5174, -0.1087, '{"monday": "24/7", "tuesday": "24/7", "wednesday": "24/7", "thursday": "24/7", "friday": "24/7", "saturday": "24/7", "sunday": "24/7"}', 4.3, 156, true, ARRAY['24/7 Access', 'Group Classes', 'Personal Training', 'Changing Rooms', 'Free WiFi'], ARRAY['Weight Training', 'Cardio', 'HIIT Classes']),
    
    (gym_cat_id, 'The Gym Covent Garden', 'Premium fitness center in the heart of London with expert trainers', '+44 20 7240 1234', 'info@thegymcg.com', 'https://www.thegym.co.uk', '15 Long Acre', 'London', 'WC2E 9LH', 51.5130, -0.1276, '{"monday": "06:00-23:00", "tuesday": "06:00-23:00", "wednesday": "06:00-23:00", "thursday": "06:00-23:00", "friday": "06:00-23:00", "saturday": "08:00-20:00", "sunday": "09:00-18:00"}', 4.7, 89, true, ARRAY['Personal Training', 'Group Classes', 'Nutrition Advice', 'Sauna'], ARRAY['Strength Training', 'Functional Fitness', 'Boxing']),
    
    -- Nutritionists
    (nutrition_cat_id, 'London Nutrition Centre', 'Expert nutritional advice for optimal health and wellbeing', '+44 20 7636 4444', 'info@londonnutrition.co.uk', 'https://www.londonnutrition.co.uk', '85 Wimpole Street', 'London', 'W1G 9RJ', 51.5186, -0.1497, '{"monday": "09:00-18:00", "tuesday": "09:00-18:00", "wednesday": "09:00-18:00", "thursday": "09:00-18:00", "friday": "09:00-17:00", "saturday": "Closed", "sunday": "Closed"}', 4.9, 67, true, ARRAY['Registered Dietitians', 'Meal Planning', 'Food Intolerance Testing'], ARRAY['Weight Management', 'Sports Nutrition', 'Digestive Health']),
    
    (nutrition_cat_id, 'Harley Street Nutrition', 'Personalized nutrition programs by qualified nutritionists', '+44 20 7224 5555', 'contact@harleynutrition.com', 'https://www.harleynutrition.com', '123 Harley Street', 'London', 'W1G 6AX', 51.5215, -0.1480, '{"monday": "08:30-17:30", "tuesday": "08:30-17:30", "wednesday": "08:30-17:30", "thursday": "08:30-17:30", "friday": "08:30-16:00", "saturday": "09:00-13:00", "sunday": "Closed"}', 4.8, 45, true, ARRAY['Private Consultations', 'Group Programs', 'Online Support'], ARRAY['Clinical Nutrition', 'Cardiac Health', 'Diabetes Management']),
    
    -- Yoga Studios
    (yoga_cat_id, 'triyoga Camden', 'Award-winning yoga studio offering diverse classes for all levels', '+44 20 7483 3344', 'camden@triyoga.co.uk', 'https://www.triyoga.co.uk', '57 Jamestown Road', 'London', 'NW1 7DB', 51.5406, -0.1424, '{"monday": "06:30-21:30", "tuesday": "06:30-21:30", "wednesday": "06:30-21:30", "thursday": "06:30-21:30", "friday": "06:30-20:00", "saturday": "08:00-18:00", "sunday": "09:00-20:00"}', 4.6, 234, true, ARRAY['Hot Yoga Room', 'Meditation Space', 'Props Available', 'Changing Rooms'], ARRAY['Hatha Yoga', 'Vinyasa Flow', 'Hot Yoga', 'Meditation']),
    
    (yoga_cat_id, 'FRAME Fitzrovia', 'Boutique fitness studio specializing in yoga and wellness', '+44 20 3696 3500', 'fitzrovia@moveyourframe.com', 'https://www.moveyourframe.com', '42 New Cavendish Street', 'London', 'W1G 8UB', 51.5181, -0.1437, '{"monday": "06:00-21:00", "tuesday": "06:00-21:00", "wednesday": "06:00-21:00", "thursday": "06:00-21:00", "friday": "06:00-20:00", "saturday": "08:00-18:00", "sunday": "09:00-19:00"}', 4.5, 178, true, ARRAY['Premium Studios', 'Luxury Amenities', 'Expert Instructors'], ARRAY['Power Yoga', 'Yin Yoga', 'Pilates', 'Barre']),
    
    -- Mental Health
    (mental_cat_id, 'Therapy Central', 'Professional counseling and therapy services in central London', '+44 20 7580 4224', 'appointments@therapycentral.co.uk', 'https://www.therapycentral.co.uk', '88 Portland Place', 'London', 'W1B 1NT', 51.5207, -0.1451, '{"monday": "09:00-20:00", "tuesday": "09:00-20:00", "wednesday": "09:00-20:00", "thursday": "09:00-20:00", "friday": "09:00-18:00", "saturday": "10:00-16:00", "sunday": "Closed"}', 4.7, 92, true, ARRAY['Individual Therapy', 'Couples Therapy', 'Group Sessions', 'Online Consultations'], ARRAY['CBT', 'EMDR', 'Anxiety Treatment', 'Depression Therapy']),
    
    -- Physiotherapy
    (physio_cat_id, 'Complete Physio', 'Comprehensive physiotherapy and sports injury clinic', '+44 20 7935 7999', 'info@completephysio.co.uk', 'https://www.completephysio.co.uk', '47 Manchester Street', 'London', 'W1U 7PL', 51.5197, -0.1512, '{"monday": "07:00-20:00", "tuesday": "07:00-20:00", "wednesday": "07:00-20:00", "thursday": "07:00-20:00", "friday": "07:00-19:00", "saturday": "08:00-14:00", "sunday": "Closed"}', 4.8, 156, true, ARRAY['Sports Massage', 'Pilates Studio', 'Hydrotherapy Pool', 'Private Treatment Rooms'], ARRAY['Sports Injuries', 'Back Pain', 'Neck Pain', 'Post-Surgery Rehabilitation']),
    
    -- Pharmacies
    (pharmacy_cat_id, 'Boots Pharmacy Oxford Street', 'Full-service pharmacy with health services and consultations', '+44 20 7491 8546', 'oxford.street@boots.co.uk', 'https://www.boots.com', '360 Oxford Street', 'London', 'W1C 1JN', 51.5145, -0.1543, '{"monday": "08:00-22:00", "tuesday": "08:00-22:00", "wednesday": "08:00-22:00", "thursday": "08:00-22:00", "friday": "08:00-22:00", "saturday": "08:00-22:00", "sunday": "12:00-18:00"}', 4.2, 789, true, ARRAY['Prescription Services', 'Health Consultations', 'Travel Clinic', 'Blood Pressure Monitoring'], ARRAY['Medication Reviews', 'Flu Vaccinations', 'Health Screening']),
    
    (pharmacy_cat_id, 'John Bell & Croyden', 'Historic pharmacy providing personalized healthcare services', '+44 20 7935 5555', 'dispensary@johnbellcroyden.co.uk', 'https://www.johnbellcroyden.co.uk', '50-54 Wigmore Street', 'London', 'W1U 2AU', 51.5166, -0.1499, '{"monday": "08:30-18:00", "tuesday": "08:30-18:00", "wednesday": "08:30-18:00", "thursday": "08:30-18:00", "friday": "08:30-18:00", "saturday": "09:00-17:00", "sunday": "Closed"}', 4.6, 234, true, ARRAY['Bespoke Prescriptions', 'Medical Equipment', 'Travel Health', 'Private Consultations'], ARRAY['Compounding Pharmacy', 'Specialist Medicines', 'Medical Devices']),
    
    -- Alternative Medicine
    (alt_med_cat_id, 'The Hale Clinic', 'Integrated health clinic offering complementary and alternative medicine', '+44 20 7631 0156', 'info@haleclinic.com', 'https://www.haleclinic.com', '7 Park Crescent', 'London', 'W1B 1PF', 51.5225, -0.1456, '{"monday": "09:00-20:00", "tuesday": "09:00-20:00", "wednesday": "09:00-20:00", "thursday": "09:00-20:00", "friday": "09:00-18:00", "saturday": "09:00-17:00", "sunday": "Closed"}', 4.4, 167, true, ARRAY['Acupuncture', 'Massage Therapy', 'Nutritional Medicine', 'Homeopathy'], ARRAY['Traditional Chinese Medicine', 'Osteopathy', 'Naturopathy', 'Reflexology']),
    
    (alt_med_cat_id, 'London Massage Company', 'Professional massage therapy for health and relaxation', '+44 20 7637 8877', 'bookings@londonmassage.co.uk', 'https://www.londonmassage.co.uk', '12 Devonshire Street', 'London', 'W1W 5DR', 51.5198, -0.1471, '{"monday": "09:00-21:00", "tuesday": "09:00-21:00", "wednesday": "09:00-21:00", "thursday": "09:00-21:00", "friday": "09:00-19:00", "saturday": "10:00-18:00", "sunday": "11:00-17:00"}', 4.3, 298, true, ARRAY['Deep Tissue Massage', 'Sports Massage', 'Pregnancy Massage', 'Aromatherapy'], ARRAY['Therapeutic Massage', 'Injury Recovery', 'Stress Relief', 'Muscle Tension']);

END $$;