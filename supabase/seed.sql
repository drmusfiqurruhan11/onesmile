-- ==============================================================================
-- One Smile Dental Lounge - Supabase Production Seed Data
-- Full migration of existing static data into relational PostgreSQL database
-- ==============================================================================

-- 1. Insert Site Settings
INSERT INTO site_settings (
    clinic_name, phone, phone_2, phone_tel, whatsapp, address, address_note,
    hours_en, hours_bn, facebook_url, google_reviews_url, map_embed, map_link,
    rating_score, rating_count
) VALUES (
    'One Smile Dental Lounge',
    '01710-077399',
    '01970-077399',
    '+8801710077399',
    '8801710077399',
    'House #30 (3rd Floor, 3/B), Gareeb-E-Newaz Road, Sector 11, Uttara, Dhaka-1230',
    'Opposite Zam Zam Tower',
    'Opens 10 AM · Closed on Friday',
    'সকাল ১০টা থেকে খোলা · শুক্রবার বন্ধ',
    'https://www.facebook.com/OneSmileDL/',
    'https://www.google.com/search?q=one+smile+dental#lrd=0x3755c40eaaaaaaab:0x4a1402a5ba103823,1,,,,',
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3648.4236741626796!2d90.3905518!3d23.8745907!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755c40eaaaaaaab%3A0x4a1402a5ba103823!2sOne%20Smile%20Dental%20Lounge!5e0!3m2!1sen!2sbd!4v1793946094499!5m2!1sen!2sbd',
    'https://www.google.com/maps/place/One+Smile+Dental+Lounge/@23.8745907,90.3905518,17z',
    4.8,
    376
);

-- 2. Insert Doctors
INSERT INTO doctors (slug, name, initials, role_en, role_bn, creds, bio_en, bio_bn, is_lead, order_index) VALUES
(
    'md-musfiqur-ruhan',
    'Dr. Md. Musfiqur Ruhan',
    'MR',
    'Lead Dentist · Microscope Endodontics',
    'প্রধান দন্ত চিকিৎসক · মাইক্রোস্কোপ এন্ডোডন্টিক্স',
    'BDS (SDC), FICD (USA), PGT (Japan), PGT (OMFS)',
    'Founder of One Smile Dental Lounge. Specialist in Microscope-assisted root canal and complex oral rehabilitation since 2015.',
    'ওয়ান স্মাইল ডেন্টাল লাউঞ্জের প্রতিষ্ঠাতা। ২০১৫ সাল থেকে মাইক্রোস্কোপ-সহায়তায় আধুনিক রুট ক্যানেল এবং জটিল ওরাল চিকিৎসার বিশেষজ্ঞ।',
    TRUE,
    1
),
(
    'sara-rowshan',
    'Dr. Sara Rowshan',
    'SR',
    'Implant & Children''s Dentistry',
    'ইমপ্লান্ট ও শিশু দন্তচিকিৎসা',
    'BDS (DU), MPH (NSU), PGT (Surgery)',
    'Specialist in pediatric dentistry and dental implants with patient-first empathetic care.',
    'শিশু দন্তচিকিৎসা এবং ডেন্টাল ইমপ্লান্টে অভিজ্ঞ চিকিৎসক।',
    FALSE,
    2
),
(
    'dil-afroz-diba',
    'Dr. Dil Afroz Diba',
    'DD',
    'Conservative & Orthodontics',
    'কনজারভেটিভ ও আঁকাবাঁকা দাঁতের চিকিৎসা',
    'BDS (DU), PGT (Conservative, OMFS, Ortho)',
    'Focused on conservative tooth preservation and modern alignment solutions.',
    'দাঁত সংরক্ষণ ও অর্থোডন্টিক্সে বিশেষ প্রশিক্ষণপ্রাপ্ত।',
    FALSE,
    3
),
(
    'muzahida-momotaj-naher-mumu',
    'Dr. Muzahida Momotaj Naher Mumu',
    'MM',
    'Endodontics & Oral Surgery',
    'এন্ডোডন্টিক্স ও ওরাল সার্জারি',
    'BDS (DU), PGT (Endo, BSMMU), PGT (OMFS)',
    'Expertise in root canals, painless extractions and advanced oral surgical procedures.',
    'রুট ক্যানেল এবং পেইনলেস সার্জিক্যাল এক্সট্রাকশনে অভিজ্ঞ।',
    FALSE,
    4
),
(
    'momenin-shahria',
    'Dr. Momenin Shahria',
    'MS',
    'General Dentistry',
    'জেনারেল ডেন্টিস্ট্রি',
    'BDS (SDC)',
    'Comprehensive family dentistry, preventive examinations and restorations.',
    'সার্বিক ফ্যামিলি ডেন্টিস্ট্রি ও দাঁতের যত্নে অভিজ্ঞ।',
    FALSE,
    5
),
(
    'susmita-bhowmik',
    'Dr. Susmita Bhowmik',
    'SB',
    'Endodontics & Aesthetic Dentistry',
    'এন্ডোডন্টিক্স ও এস্থেটিক ডেন্টিস্ট্রি',
    'BDS, PGT, Special Training on Endodontics & Aesthetic Dentistry',
    'Trained in endodontic procedures and aesthetic dentistry for natural, comfortable smile care.',
    'এন্ডোডন্টিক চিকিৎসা ও এস্থেটিক ডেন্টিস্ট্রিতে বিশেষ প্রশিক্ষণপ্রাপ্ত চিকিৎসক।',
    FALSE,
    6
);

-- 3. Insert All 10 Services
INSERT INTO services (slug, name_en, name_bn, short_en, short_bn, intro_en, intro_bn, img, order_index, groups) VALUES
(
    'gum-care',
    'Oral Hygiene & Gum Care',
    'মুখের পরিচ্ছন্নতা ও মাড়ির যত্ন',
    'Professional cleaning and gum treatment.',
    'প্রফেশনাল স্কেলিং ও মাড়ির চিকিৎসা।',
    'Professional cleaning and periodontal care. The right level is chosen after we check your gums, deposits and clinical findings.',
    'মাড়ি পরীক্ষা করে আপনার দাঁতের স্তর ও মাড়ির অবস্থা অনুযায়ী সঠিক স্কেলিং ও চিকিৎসা বেছে নেওয়া হয়।',
    '/services/01_cleaning.jpg',
    1,
    '[{"items": [{"name": "Regular Scaling", "d": "Routine professional removal of plaque, calculus and surface deposits."}, {"name": "Deep Scaling", "d": "More thorough scaling for heavier deposits and gum inflammation."}, {"name": "Professional Scaling", "d": "Comprehensive professional cleaning for more advanced needs."}, {"name": "Deep Curettage", "d": "Deep cleaning of inflamed gum-pocket tissue, where needed."}, {"name": "Regular Polishing", "d": "Smooths tooth surfaces after cleaning and lifts light stains."}, {"name": "Fluoride Polishing", "d": "Polishing with fluoride support to protect enamel."}, {"name": "Gum Therapy", "d": "Non-surgical gum treatment planned for your gum condition."}, {"name": "Laser Gum Therapy", "d": "Laser-assisted gum treatment where clinically suitable."}]}]'::jsonb
),
(
    'veneers-esthetic',
    'Veneers & Esthetic Restorations',
    'ভিনিয়ার ও কসমেটিক ডেন্টিস্ট্রি',
    'Better colour, shape and smile, including diastema closure.',
    'দাঁতের রঙ, আকার ও ফাঁকা দূর করে সুন্দর হাসি।',
    'Smile-enhancing restorations that improve tooth colour, shape and contour, and close front-teeth gaps (diastema), while keeping your bite working well.',
    'দাঁতের প্রাকৃতিক গঠন ও কামড় ঠিক রেখে রঙ, আকার এবং সামনের দাঁতের ফাঁকা (ডায়াস্টেমা) ঠিক করার আধুনিক চিকিৎসা।',
    '/services/05_cosmetic.jpg',
    2,
    '[{"items": [{"name": "Composite Veneer", "d": "Tooth-coloured resin veneer shaped directly on the tooth."}, {"name": "E.max Veneer", "d": "Ceramic veneer for the most natural-looking front teeth."}, {"name": "360 Veneer", "d": "A full-wrap veneer option, chosen case by case."}, {"name": "U Veneer", "d": "A veneer option finalised after your assessment."}, {"name": "Esthetic Restoration", "d": "Advanced tooth-coloured restoration focused on natural form."}, {"name": "Laser Cosmetic Filling", "d": "Tooth-coloured filling with a laser-assisted workflow where suitable."}, {"name": "Midline Diastema Correction", "d": "Closing the gap between the front teeth with veneers or composite."}]}]'::jsonb
),
(
    'fillings',
    'Composite Filling & Restoration',
    'কম্পোজিট ফিলিং ও রিস্টোরেশন',
    'Tooth-coloured fillings for every type of cavity.',
    'প্রাকৃতিক রঙের ফিলিং দাঁতের সব ধরনের ক্ষয়ের জন্য।',
    'Tooth-coloured fillings chosen by where the cavity is and the material that suits you best: Japanese, Korean or USA composites, glass ionomer and light-cure options.',
    'ক্যাভিটির অবস্থান ও প্রয়োজনীয়তা অনুযায়ী সেরা মানের জাপানি, কোরিয়ান বা ইউএসএ কম্পোজিট ফিলিং।',
    '/services/03_filling.jpg',
    3,
    '[{"title": "Composite fillings by cavity class", "items": [{"name": "Class I", "d": "Biting-surface pits and grooves, usually on back teeth."}, {"name": "Class II", "d": "Surfaces between back teeth."}, {"name": "Class III", "d": "Side surface of a front tooth, without the biting edge."}, {"name": "Class IV", "d": "Front tooth involving the biting edge or a corner."}, {"name": "Class V", "d": "Near the gumline of the tooth."}, {"name": "High-Strength Composite", "d": "Extra-strong composite for heavy-bite areas."}]}, {"title": "Other fillings", "items": [{"name": "Glass Ionomer (GIC)", "d": "Fluoride-releasing filling, ideal near the gumline and for children."}, {"name": "Temporary Filling", "d": "Protective filling placed between visits."}]}]'::jsonb
),
(
    'root-canal',
    'Microscopic Root Canal Treatment',
    'মাইক্রোস্কোপিক রুট ক্যানেল চিকিৎসা',
    'Save damaged teeth painlessly under optical microscope.',
    'উন্নত ডেন্টাল মাইক্রোস্কোপের সাহায্যে দাঁত রক্ষা করুন ব্যথাহীনভাবে।',
    'Advanced endodontic care using surgical operating microscopes to visualize and treat complex root anatomy without pain.',
    'অত্যাধুনিক সার্জিক্যাল মাইক্রোস্কোপের সাহায্যে অতি সূক্ষ্ম ক্যানেল নিখুঁতভাবে পরিষ্কার ও সিল করে দাঁত সংরক্ষণ।',
    '/services/02_root_canal.jpg',
    4,
    '[{"items": [{"name": "Anterior Root Canal", "d": "Front tooth root canal treatment."}, {"name": "Premolar Root Canal", "d": "Middle chewing tooth treatment."}, {"name": "Molar Root Canal", "d": "Back molar root canal involving multiple curved canals."}, {"name": "Re-Root Canal Treatment", "d": "Retreatment of previously failing root canals under microscope."}]}]'::jsonb
),
(
    'crowns-bridges',
    'Crowns & Bridges',
    'ক্যাপ ও ব্রিজ',
    'Protect and replace missing teeth with natural-looking crowns.',
    'দাঁত সুরক্ষা ও প্রতিস্থাপনে প্রাকৃতিক টেকসই ক্যাপ।',
    'Durable and lifelike restorations using Zirconia, E.max, and porcelain to restore function and bite.',
    'জিরকোনিয়া, ইম্যাক্স ও উন্নত সিরামিক ক্যাপের মাধ্যমে দাঁতের আসল রূপ ও চিবানোর শক্তি ফিরিয়ে আনা।',
    '/services/04_crown.jpg',
    5,
    '[{"items": [{"name": "Zirconia Crown", "d": "High strength monolithic and layered zirconia."}, {"name": "E.max Ceramic Crown", "d": "Ultimate esthetics for front teeth."}, {"name": "Porcelain Fused to Metal (PFM)", "d": "Classic durable crown with metal substructure."}, {"name": "Fixed Dental Bridge", "d": "Replace one or more missing teeth supported by neighboring teeth."}]}]'::jsonb
),
(
    'dentures',
    'Dentures & Removable Teeth',
    'ডেন্টাল ডেনচার (বাঁধানো দাঁত)',
    'Comfortable partial and complete dentures.',
    'আরামদায়ক সম্পূর্ণ ও আংশিক বাঁধানো দাঁত।',
    'Custom-fitted complete and partial removable dentures designed for stability and clear speech.',
    'স্বাভাবিকভাবে কথা বলা ও সহজে খাবার চিবানোর উপযোগী কাস্টম ডেনচার।',
    '/services/06_denture.jpg',
    6,
    '[{"items": [{"name": "Complete Denture", "d": "Full arch replacement for upper or lower jaw."}, {"name": "Flexible Partial Denture", "d": "Comfortable metal-free lightweight partial denture."}, {"name": "Cast Partial Denture", "d": "Rigid precision metal frame denture."}]}]'::jsonb
),
(
    'whitening',
    'Teeth Whitening',
    'দাঁত হোয়াইটনিং ও উজ্জ্বলতা',
    'Safe clinical teeth whitening for a bright smile.',
    'নিরাপদ উপায়ে দাঁতের রঙ উজ্জ্বল ও আকর্ষণীয় করুন।',
    'In-office professional whitening that safely lifts deep stains while protecting enamel.',
    'দাঁতের এনামেল সুরক্ষিত রেখে গভীর দাগ দূর করে উজ্জ্বল প্রাকৃতিক হাসি ফিরিয়ে আনা।',
    '/services/07_whitening.jpg',
    7,
    '[{"items": [{"name": "In-Office Clinical Whitening", "d": "Fast visible results in a single supervised visit."}, {"name": "Home Whitening Kit", "d": "Custom trays and professional gel for gradual home brightening."}]}]'::jsonb
),
(
    'oral-surgery',
    'Oral Surgery & Extractions',
    'ওরাল সার্জারি ও দাঁত তোলা',
    'Painless extractions and wisdom tooth surgical removal.',
    'ব্যথাহীনভাবে আক্কেল দাঁত ও জটিল দাঁতের সার্জারি।',
    'Aseptic surgical extractions and wisdom tooth removal under local anesthesia with minimal recovery time.',
    'আধুনিক অ্যান্টিসেপ্টিক পরিবেশে লোকাল অ্যানেস্থেসিয়া দিয়ে সম্পূর্ণ ব্যথামুক্ত আক্কেল দাঁত অপসারণ।',
    '/services/08_surgery.jpg',
    8,
    '[{"items": [{"name": "Simple Extraction", "d": "Routine painless tooth removal."}, {"name": "Surgical Extraction", "d": "Removal of broken or retained roots."}, {"name": "Impacted Wisdom Tooth Surgery", "d": "Careful surgical removal of impacted third molars."}]}]'::jsonb
),
(
    'children',
    'Children''s Dentistry',
    'শিশুদের দাঁতের যত্ন',
    'Child-friendly, fear-free gentle dental care.',
    'ভয়হীন ও শিশুবান্ধব পরিবেশে যত্নশীল চিকিৎসা।',
    'Preventive and restorative pediatric dental care designed to build lifelong oral health habits without fear.',
    'শিশুর দাঁতের ক্ষয় রোধ, ফ্লোরাইড থেরাপি ও সিল্যান্ট দিয়ে যত্নশীল চিকিৎসা।',
    '/services/09_children.jpg',
    9,
    '[{"items": [{"name": "Pit & Fissure Sealant", "d": "Protective resin coating preventing decay on deep grooves."}, {"name": "Fluoride Application", "d": "Strengthens young enamel against cavities."}, {"name": "Pulpotomy & Stainless Steel Crown", "d": "Preserve baby molar teeth until natural shedding."}]}]'::jsonb
),
(
    'dental-implants',
    'Dental Implants',
    'ডেন্টাল ইমপ্লান্ট',
    'Permanent tooth replacement that looks and feels natural.',
    'চিরস্থায়ী দাঁত প্রতিস্থাপন যা দেখতে ও ব্যবহারে একদম আসল।',
    'Titanium dental implants placed with precision surgery to replace missing tooth roots permanently.',
    'প্রাকৃতিক দাঁতের শেকড়ের মতো চোয়ালের হাড়ে ফিক্সড টাইটানিয়াম ইমপ্লান্ট স্থাপন।',
    '/services/10_implant.jpg',
    10,
    '[{"items": [{"name": "Single Tooth Implant", "d": "Replace individual missing tooth without altering adjacent teeth."}, {"name": "Full Arch Implant Rehabilitation", "d": "Fixed bridge supported by 4 to 6 strategic implants."}]}]'::jsonb
);

-- 4. Insert Real Google Reviews
INSERT INTO reviews (name, rating, text, link, when_date, is_featured, order_index) VALUES
('Mst Tamanna', 5, 'We recently got my mother''s dental treatment done at One Smile Dental Lounge, and we had a wonderful experience! The doctor was exceptionally gentle, polite, and patient while listening to her concerns and providing treatment. The clinic''s environment is very clean and welcoming. My mother is extremely comfortable and satisfied with the care she received. Highly recommended for anyone looking for reliable dental treatment..', 'https://share.google/vDLuttLOTFP6ytzUG', 'Nov 2026', TRUE, 1),
('Mehvish Aslam', 5, 'Very pleased to visit one of the best dental clinic i have ever been to.DrRuhan did my wisdom tooth extraction at every step he made me feel listened to and comfortable. Procedure was quick and smooth hardly felt any pain afterwards.Truely grateful for such a skilled and caring dental surgeon. Highly recommend for good dental care!', 'https://share.google/r6G9V6TFmWi1sgEv0', '2025', TRUE, 2),
('Muzahidul Islam Rasel', 5, 'One Smile Dental Lounge is a welcoming and modern clinic. Dr. Ruhan is very professional, caring, and attentive—he explains everything clearly and makes sure patients feel comfortable. Highly recommended for anyone looking for quality dental care', 'https://share.google/KVbNRO37bYj9dCrhR', '2025', TRUE, 3),
('Hanan Majeed', 5, 'Dr.Ruhan is The best Dentist and Surgeon i’ve ever been to and he’s the nicest person i have ever met,humble,dedicated and experienced in his profession,My dental extraction was quick,painless,with full aseptic measures.', 'https://share.google/uZD619Km4Z0ultxOz', '2025', TRUE, 4),
('md habib ul Alam', 5, 'I am very pleased with the service of "One smile" have provided. Experience, caring doctor treated my daughter well. Patient satisfaction and clinical hygiene are the topmost priorities.', 'https://share.google/VwSSohNx0v88GrSAe', '2024', TRUE, 5),
('Sabbir Ahmed', 5, 'Painless root canel treatment and perfect seal thanks doctor for best treatment ever.', 'https://share.google/cz72MxDTupkzCvshN', '2026', TRUE, 6),
('Quanita Saleque', 5, 'One smile dental lounge is a top dental clinic in uttara Dhaka. All assistant and receptionist are well-behaved and easy to excess. All doctor are doing great. My doctor specifically Dr sara', 'https://share.google/jzQN800LvBAM2RwpI', '2026', FALSE, 7),
('Arshad Ali', 5, 'One of the best dental clinic with high sterilization and good ethics. Receptionist and manager is good.', 'https://share.google/ve6AHSXJR3rVCNIhs', '2024', FALSE, 8),
('Khalilur Rahman Kochi', 5, 'Doctor Mushfiqur Ruhan He is just awesome, passionate, polite and modern dentist in Bangladesh that I have ever seen. I''m also patient of him. My two teeth condition was very. Alhamdulillah because of his intelligence treatment I got back my teeth.', 'https://share.google/MONxYONFoPO8VzGnB', '2019', FALSE, 9),
('Dudu Mia', 5, 'I have a best experience in root canal treatment without pain .. every doctor had desent behave .. I''m happy for a good treatment..', 'https://share.google/yds7IqNvKSVTEIjwc', '2026', FALSE, 10),
('Jaffrey Alam', 5, 'Thanks a lot dr ruhan and dr sara mou . Its a great clinic and clean environment.', 'https://share.google/AuF3zAztxw3VcAWKD', '2026', FALSE, 11),
('mohsin kamal', 5, 'One of the best dental clinic in Bangladesh. Most modern and advaned dental clinic with all equipment', 'https://share.google/VcsHGXcyOkyjyJIsj', '2024', FALSE, 12),
('Firoz Kabir', 5, 'one smile Dental louge is one of the best root canal center in Bangladesh. all doctor are polite and professional', 'https://share.google/sGtDtioO7BmdEZJgb', '2026', FALSE, 13),
('Ridoy Das', 5, 'This was painless extraction ...thanks to doctor and assistant .. they are very helpful.', 'https://share.google/iPDOUxtp77YPNlEEl', '2026', FALSE, 14),
('Raju Billah', 5, 'Best dental clinic one smile dental lounge. Root cenal treatment kory c. Kono doroner pain pai nai. Thank u one smile dental.', 'https://share.google/0pF3s5q0mQiG8JsRt', '2025', FALSE, 15);

-- 5. Insert Facebook Reels & Sample YouTube Videos
INSERT INTO videos (platform, video_id, original_url, embed_url, views, topic, caption_bn, is_featured, order_index) VALUES
('facebook_reel', '1406616484921533', 'https://www.facebook.com/reel/1406616484921533', 'https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F1406616484921533&show_text=false&width=270&height=480&t=0', '1.8K', 'general', 'ওয়ান স্মাইল ডেন্টাল লাউঞ্জে আধুনিক চিকিৎসা অভিজ্ঞতা', TRUE, 1),
('facebook_reel', '1615371880217598', 'https://www.facebook.com/reel/1615371880217598', 'https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F1615371880217598&show_text=false&width=270&height=480&t=0', '1.3K', 'general', 'দাঁতের সঠিক যত্ন ও পরামর্শ', TRUE, 2),
('facebook_reel', '914474514613821', 'https://www.facebook.com/reel/914474514613821', 'https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F914474514613821&show_text=false&width=270&height=480&t=0', '1.1K', 'general', 'কেন নিয়মিত ডেন্টাল চেকআপ জরুরি?', TRUE, 3),
('facebook_reel', '28033426899682766', 'https://www.facebook.com/reel/28033426899682766', 'https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F28033426899682766&show_text=false&width=270&height=480&t=0', '976', 'root-canal', 'আমার দাঁতে কোনো ব্যথা নেই কিন্তু আমার রুট ক্যানেল কি লাগতে পারে ?', TRUE, 4),
('facebook_reel', '1006734392232703', 'https://www.facebook.com/reel/1006734392232703', 'https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F1006734392232703&show_text=false&width=270&height=480&t=0', '898', 'general', 'উন্নত প্রযুক্তির চিকিৎসা সেবা', TRUE, 5),
('facebook_reel', '1294079259176800', 'https://www.facebook.com/reel/1294079259176800', 'https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F1294079259176800&show_text=false&width=270&height=480&t=0', '890', 'children', 'বাচ্চাদের দাঁত নিয়ে আমাদের খুব কমন একটা ভুল ধারণা', TRUE, 6),
('facebook_reel', '1876227476686537', 'https://www.facebook.com/reel/1876227476686537', 'https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F1876227476686537&show_text=false&width=270&height=480&t=0', '377', 'crowns', 'দাঁতে ক্যাপ থাকলে কি ওযু হবে কিংবা নামাজ হবে ?', FALSE, 7),
('facebook_reel', '2490859921421853', 'https://www.facebook.com/reel/2490859921421853', 'https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F2490859921421853&show_text=false&width=270&height=480&t=0', '508', 'whitening', 'পার্পল টুথপেস্ট কি আসলেই দাঁত সাদা করে।', FALSE, 8);

-- 6. Insert Gallery Items
INSERT INTO gallery_items (title_en, title_bn, image_url, category, order_index) VALUES
('Microscope Treatment Room', 'মাইক্রোস্কোপ চিকিৎসা কক্ষ', '/services/02_root_canal.jpg', 'clinic', 1),
('Dental Lounge Interior', 'ডেন্টাল লাউঞ্জ ইন্টেরিয়র', '/services/01_cleaning.jpg', 'clinic', 2),
('Sterilization Setup', 'আধুনিক জীবাণুমুক্তকরণ ব্যবস্থা', '/services/08_surgery.jpg', 'clinic', 3),
('Smile Transformation Case', 'স্মাইল মেকওভার কেস', '/services/05_cosmetic.jpg', 'smile-makeover', 4),
('Advanced Dental Chair', 'অত্যাধুনিক ডেন্টাল চেয়ার', '/services/04_crown.jpg', 'equipment', 5),
('Cosmetic Veneer Restoration', 'কসমেটিক ভিনিয়ার রিস্টোরেশন', '/services/07_whitening.jpg', 'treatments', 6);
