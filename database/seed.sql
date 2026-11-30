-- Stray Alert MVP Seed Data
-- PostgreSQL / Supabase
-- Run AFTER supabase_schema.sql in the Supabase SQL Editor.
-- Safe to run once on a fresh database.

INSERT INTO owners (
    full_name,
    email,
    contact_number,
    address,
    password_hash,
    is_admin
) VALUES
    ('Maria Santos', 'maria.santos@example.com', '09171234567', '123 Mabini St', 'hashed_password', FALSE),
    ('Jose Reyes', 'jose.reyes@example.com', '09179876543', '456 Rizal Ave', 'hashed_password', FALSE),
    ('Ana Cruz', 'ana.cruz@example.com', '09281234567', '789 Bonifacio St', 'hashed_password', TRUE),
    ('Pedro Garcia', 'pedro.garcia@example.com', '09381234567', '321 Quezon Blvd', 'hashed_password', FALSE),
    ('Lisa Tan', 'lisa.tan@example.com', '09481234567', '654 Luna St', 'hashed_password', FALSE);

INSERT INTO pets (
    owner_id,
    pet_name,
    species,
    sex,
    breed,
    color_markings,
    age_years,
    description,
    photo,
    is_vaccinated,
    vaccine_name,
    last_vaccination_date
) VALUES
    ((SELECT owner_id FROM owners WHERE email = 'maria.santos@example.com'), 'Max', 'Dog', 'Male', 'Aspin', 'Brown', 3, 'Friendly guard dog', NULL, TRUE, 'Rabies', '2025-01-15'),
    ((SELECT owner_id FROM owners WHERE email = 'maria.santos@example.com'), 'Luna', 'Cat', 'Female', 'Persian', 'White', 2, 'Calm indoor cat', NULL, TRUE, 'FVRCP', '2025-02-10'),
    ((SELECT owner_id FROM owners WHERE email = 'maria.santos@example.com'), 'Rocky', 'Dog', 'Male', 'Beagle', 'Black', 4, 'Loves long walks', NULL, FALSE, NULL, NULL),

    ((SELECT owner_id FROM owners WHERE email = 'jose.reyes@example.com'), 'Bella', 'Dog', 'Female', 'Poodle', 'Brown', 1, 'Energetic puppy', NULL, TRUE, 'DHPP', '2025-03-01'),
    ((SELECT owner_id FROM owners WHERE email = 'jose.reyes@example.com'), 'Milo', 'Cat', 'Male', 'Siamese', 'Cream', 5, 'Very vocal cat', NULL, FALSE, NULL, NULL),
    ((SELECT owner_id FROM owners WHERE email = 'jose.reyes@example.com'), 'Coco', 'Dog', 'Female', 'Shih Tzu', 'White', 2, 'Small apartment dog', NULL, TRUE, 'Rabies', '2025-01-20'),

    ((SELECT owner_id FROM owners WHERE email = 'ana.cruz@example.com'), 'Tiger', 'Dog', 'Male', 'Aspin', 'Yellow', 6, 'Strong and loyal', NULL, TRUE, 'DHPP', '2024-12-05'),
    ((SELECT owner_id FROM owners WHERE email = 'ana.cruz@example.com'), 'Mochi', 'Cat', 'Female', 'Bengal', 'Orange', 1, 'Playful kitten', NULL, TRUE, 'FVRCP', '2025-04-11'),
    ((SELECT owner_id FROM owners WHERE email = 'ana.cruz@example.com'), 'Bear', 'Dog', 'Male', 'Poodle', 'Gray', 3, 'Gentle with kids', NULL, FALSE, NULL, NULL),

    ((SELECT owner_id FROM owners WHERE email = 'pedro.garcia@example.com'), 'Daisy', 'Dog', 'Female', 'Beagle', 'White', 4, 'Good tracker', NULL, TRUE, 'Rabies', '2025-02-28'),
    ((SELECT owner_id FROM owners WHERE email = 'pedro.garcia@example.com'), 'Simba', 'Cat', 'Male', 'Persian', 'Gray', 2, 'Lazy but affectionate', NULL, TRUE, 'FVRCP', '2025-03-15'),
    ((SELECT owner_id FROM owners WHERE email = 'pedro.garcia@example.com'), 'Duke', 'Dog', 'Male', 'Shih Tzu', 'Brown', 5, 'Senior dog', NULL, FALSE, NULL, NULL),

    ((SELECT owner_id FROM owners WHERE email = 'lisa.tan@example.com'), 'Ruby', 'Dog', 'Female', 'Poodle', 'Black', 1, 'Tiny but brave', NULL, TRUE, 'DHPP', '2025-05-02'),
    ((SELECT owner_id FROM owners WHERE email = 'lisa.tan@example.com'), 'Nala', 'Cat', 'Female', 'Siamese', 'Seal', 3, 'Curious explorer', NULL, TRUE, 'Rabies', '2025-01-30'),
    ((SELECT owner_id FROM owners WHERE email = 'lisa.tan@example.com'), 'Toby', 'Dog', 'Male', 'Aspin', 'White', 2, 'Loves fetch', NULL, FALSE, NULL, NULL);
