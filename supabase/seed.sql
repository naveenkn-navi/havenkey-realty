-- HavenKey Realty — Seed Data (14 Indian Luxury Residences + Images)
-- Run this AFTER 001_initial_schema.sql in the Supabase SQL Editor.
-- Safe to re-run (uses ON CONFLICT DO NOTHING on slug).

with inserted as (
  insert into public.properties (
    slug, title, description, price, listing_type, property_type, status, is_featured,
    bedrooms, bathrooms, sqft, lot_sqft, year_built, parking_spaces,
    maintenance_monthly, property_tax_annual, facing, furnishing, rera_approved,
    address_line, neighborhood, city, state, pin_code, latitude, longitude,
    amenities, highlights
  ) values
  (
    'worli-sea-face-duplex-penthouse',
    'Sea-Facing Duplex Sky Residence at Worli Sea Face',
    'Commanding uninterrupted 270-degree views of the Arabian Sea and Bandra-Worli Sea Link, this bespoke 4 BHK duplex penthouse blends Italian travertine flooring, double-height living volumes, and a private wrap-around sunset deck. Designed for effortless entertaining with a show kitchen, private elevator lobby, and dedicated staff quarters.',
    185000000, 'sale', 'penthouse', 'active', true,
    4, 5, 4850, null, 2023, 4,
    48000, 240000, 'West (Sea Facing)', 'Semi-Furnished', true,
    '42, Worli Sea Face Promenade', 'Worli', 'Mumbai', 'Maharashtra', '400018', 19.0085, 72.8156,
    array['Private Elevator','Sea View','Infinity Pool','Concierge','Smart Home','EV Charging','Private Gym','24/7 Security'],
    array['270-degree Arabian Sea & Sea Link panorama','Double-height 22 ft. living room with motorized blinds','Private 650 Sq. Ft. landscaped sky terrace','4 covered basement car parks with EV fast charger']
  ),
  (
    'pali-hill-heritage-terrace-bandra',
    'Pali Hill Canopy Terrace Residence',
    'Tucked away on one of Bandra West''s quietest tree-lined avenues, this 3 BHK boutique floor occupies an entire level with wrap-around sit-out balconies overlooking century-old rain trees. Features Burma teak joinery, Gaggenau appliances, and sunlit corner bedrooms.',
    97500000, 'sale', 'apartment', 'active', true,
    3, 4, 2680, null, 2021, 2,
    28500, 135000, 'East', 'Semi-Furnished', true,
    '14, Nargis Dutt Road, Pali Hill', 'Bandra West', 'Mumbai', 'Maharashtra', '400050', 19.0607, 72.8265,
    array['Private Elevator','Landscaped Terrace','Smart Home','24/7 Security','Power Backup','Modular Kitchen'],
    array['Single apartment per floor for complete privacy','Walkable to Pali Hill cafes & Carter Road promenade','Acoustic double-glazed floor-to-ceiling windows']
  ),
  (
    'indiranagar-courtyard-villa-bengaluru',
    '100 Feet Road Contemporary Courtyard Villa',
    'An architectural 4 BHK sanctuary in Indiranagar crafted around a central rainwater-harvesting koi courtyard. Exposed concrete ceilings, warm Mysore teak louvers, a heated lap pool, and a glass-walled home office create an oasis minutes from Bengaluru''s finest dining.',
    64000000, 'sale', 'villa', 'active', true,
    4, 4, 4100, 3600, 2024, 3,
    12000, 92000, 'North', 'Semi-Furnished', true,
    '718, 12th Main, HAL 2nd Stage', 'Indiranagar', 'Bengaluru', 'Karnataka', '560038', 12.9719, 77.6412,
    array['Private Pool','Landscaped Garden','Smart Home','EV Charging','Solar Power','Home Office','24/7 Security'],
    array['Vastu-compliant North-facing plot in HAL 2nd Stage','Central skylit courtyard with natural cross-ventilation','10 kW rooftop solar + Tesla/Tata EV wall connector']
  ),
  (
    'sadashivanagar-canopy-bungalow-bengaluru',
    'Sadashivanagar Park-Facing Heritage Bungalow',
    'Set on a lush 6,000 Sq. Ft. corner plot opposite Sankey Tank''s green belt, this 5 BHK independent bungalow offers manicured lawns, a double-height atrium, private home cinema, and timeless stone-clad architecture in Bengaluru''s most coveted diplomatic neighborhood.',
    122000000, 'sale', 'independent_house', 'active', true,
    5, 6, 6200, 6000, 2020, 5,
    15000, 165000, 'East', 'Semi-Furnished', true,
    '28, 11th Main Road, Sadashivanagar', 'Sadashivanagar', 'Bengaluru', 'Karnataka', '560080', 13.0068, 77.5813,
    array['Landscaped Garden','Home Theatre','Private Elevator','EV Charging','Solar Power','Power Backup','24/7 Security'],
    array['6,000 Sq. Ft. freehold corner plot near Sankey Tank','8-seat acoustic Dolby Atmos screening room','Separate guest pavilion & 2-bedroom staff wing']
  ),
  (
    'dlf-golf-course-road-sky-suite-gurugram',
    'Golf Course Road Ultra-Luxury Sky Suite',
    'Overlooking the championship fairways of DLF Phase 5, this 4 BHK sky residence delivers resort-grade living with private elevator access, VRV climate control, Italian marble baths, and access to an award-winning private residents'' club and spa.',
    115000000, 'sale', 'apartment', 'active', true,
    4, 5, 5200, null, 2022, 3,
    42000, 145000, 'North-East', 'Fully Furnished', true,
    'Tower B, Golf Links Enclave, DLF Phase 5', 'DLF Phase 5', 'Gurugram', 'Haryana', '122009', 28.4369, 77.1025,
    array['Golf View','Concierge','Infinity Pool','Private Elevator','Private Gym','Smart Home','24/7 Security'],
    array['Unobstructed 18-hole golf course & Aravalli views','Turnkey interior curation by Studio Atelier','Private clubhouse with heated indoor pool & Michelin-trained chef']
  ),
  (
    'jubilee-hills-limestone-pool-villa-hyderabad',
    'Jubilee Hills Road No. 45 Limestone Pool Villa',
    'Perched on an elevated ridge in Jubilee Hills, this 4 BHK contemporary villa showcases monolithic Tandur limestone walls, cantilevered wooden decks, a 40-foot lap pool, and expansive entertaining terraces overlooking Hyderabad''s skyline.',
    89000000, 'sale', 'villa', 'active', true,
    4, 5, 5400, 4800, 2023, 4,
    18000, 112000, 'North', 'Semi-Furnished', true,
    'Plot 109, Road No. 45, Jubilee Hills', 'Jubilee Hills', 'Hyderabad', 'Telangana', '500033', 17.4326, 78.4071,
    array['Private Pool','Landscaped Garden','Home Theatre','Smart Home','EV Charging','24/7 Security'],
    array['Elevated ridge plot with panoramic city-lights deck','40-foot ozone-filtered infinity lap pool','Private glass elevator serving all three levels']
  ),
  (
    'assagao-laterite-courtyard-estate-goa',
    'Assagao Portuguese-Inspired Laterite Estate',
    'Surrounded by swaying coconut palms in North Goa''s sought-after Assagao belt, this 4 BHK bespoke estate pairs hand-dressed laterite arches and Mangalore-tiled roofs with minimalist lime-plaster interiors and a serene plunge pool.',
    56500000, 'sale', 'villa', 'active', false,
    4, 4, 3850, 5400, 2024, 2,
    14000, 58000, 'West', 'Fully Furnished', true,
    'Bairo Alto, Assagao', 'Assagao', 'Goa', 'Goa', '403507', 15.5955, 73.7717,
    array['Private Pool','Landscaped Garden','Solar Power','Power Backup','24/7 Security'],
    array['12 minutes from Vagator & Anjuna beaches','Handcrafted Goan laterite & Burma teak finishes','Strong seasonal luxury holiday rental yield']
  ),
  (
    'koregaon-park-botanical-penthouse-pune',
    'Koregaon Park Lane 7 Botanical Penthouse',
    'An airy 3 BHK penthouse crowning a boutique low-rise in Koregaon Park. Enjoy wrap-around planter decks, private jacuzzi terrace, bespoke oak cabinetry, and effortless walkability to Pune''s finest cafes and Osho Teerth Park.',
    38500000, 'sale', 'penthouse', 'active', false,
    3, 3, 2950, null, 2022, 2,
    16500, 64000, 'East', 'Semi-Furnished', true,
    'Lane 7, Koregaon Park', 'Koregaon Park', 'Pune', 'Maharashtra', '411001', 18.5362, 73.8940,
    array['Landscaped Terrace','Private Elevator','Smart Home','EV Charging','24/7 Security'],
    array['900 Sq. Ft. private rooftop entertaining deck','Only 12 residences in the entire boutique tower','2 parallel covered car bays with EV socket']
  ),
  (
    'boat-club-road-verandah-bungalow-chennai',
    'Boat Club Road Heritage Verandah Bungalow',
    'Located on Chennai''s most prestigious residential avenue, this 4 BHK independent bungalow features classic deep Madras verandahs, Athangudi-accented courtyard galleries, mature mango trees, and expansive formal entertaining rooms.',
    142000000, 'sale', 'independent_house', 'pending', false,
    4, 5, 5800, 6400, 2019, 4,
    10000, 150000, 'North', 'Semi-Furnished', true,
    '19, Boat Club Road, R.A. Puram', 'Boat Club Road', 'Chennai', 'Tamil Nadu', '600028', 13.0247, 80.2512,
    array['Landscaped Garden','Power Backup','Solar Power','24/7 Security','Home Office'],
    array['6,400 Sq. Ft. freehold avenue parcel','Deep shaded verandahs engineered for coastal breeze','Currently under offer — backup inquiries welcome']
  ),
  (
    'whitefield-palm-meadows-townhouse-bengaluru',
    'Palm Meadows Gated Row Townhouse',
    'A refined 3 BHK corner townhouse inside a gated, tree-canopied community in Whitefield. Features a private backyard patio, Skylight study loft, clubhouse tennis courts, and seamless connectivity to ITPL and international schools.',
    27500000, 'sale', 'townhouse', 'active', false,
    3, 3, 2420, 2100, 2021, 2,
    9500, 42000, 'East', 'Semi-Furnished', true,
    'Villa 44, Ramagondanahalli, Whitefield', 'Whitefield', 'Bengaluru', 'Karnataka', '560066', 12.9698, 77.7499,
    array['Landscaped Garden','Private Gym','EV Charging','Power Backup','24/7 Security'],
    array['Gated community with 70% open green space','Private 450 Sq. Ft. lawn & pergola deck','10 mins to Whitefield Metro & international schools']
  ),
  (
    'lower-parel-skyline-loft-mumbai-rent',
    'Lower Parel High-Floor Designer Residence',
    'Available for immediate executive lease, this fully furnished 3 BHK high-floor residence sits above Lower Parel''s business district with sweeping city and harbour views, hotel-grade concierge, and an Olympic sky pool.',
    220000, 'rent', 'apartment', 'active', false,
    3, 3, 2150, null, 2022, 2,
    0, 0, 'South-West', 'Fully Furnished', true,
    'Level 46, Senapati Bapat Marg, Lower Parel', 'Lower Parel', 'Mumbai', 'Maharashtra', '400013', 18.9977, 72.8286,
    array['Infinity Pool','Concierge','Private Gym','Smart Home','24/7 Security','Modular Kitchen'],
    array['Walk-in turnkey executive lease (corporate leases welcome)','46th-floor sunset skyline & Mahalaxmi Racecourse views','Includes 2 podium parking slots']
  ),
  (
    'koramangala-minimalist-duplex-bengaluru-rent',
    'Koramangala 3rd Block Tree-Lined Duplex',
    'Warm Scandinavian-meets-Indian minimalism defines this 3 BHK boutique duplex for rent in Koramangala 3rd Block. Abundant natural light, solid oak dining, private study nook, and 100% power backup.',
    145000, 'rent', 'apartment', 'active', false,
    3, 3, 2300, null, 2023, 2,
    0, 0, 'North', 'Fully Furnished', true,
    '8th Main, 3rd Block, Koramangala', 'Koramangala', 'Bengaluru', 'Karnataka', '560034', 12.9279, 77.6271,
    array['Home Office','Power Backup','EV Charging','24/7 Security','Modular Kitchen'],
    array['Quiet residential street 5 mins from Koramangala Club','Dedicated fiber-ready study for remote founders','Pet-friendly boutique building']
  ),
  (
    'vasant-vihar-diplomatic-floor-new-delhi-rent',
    'Vasant Vihar Diplomatic Enclave Builder Floor',
    'Expansive 4 BHK park-facing builder floor available for lease in South Delhi''s Vasant Vihar. Boasts a formal drawing-dining wing, private lift lobby, modular pantry, and round-the-clock perimeter security.',
    310000, 'rent', 'apartment', 'active', false,
    4, 4, 3800, null, 2023, 3,
    0, 0, 'East', 'Semi-Furnished', true,
    'C-Block, Vasant Vihar', 'Vasant Vihar', 'New Delhi', 'Delhi', '110057', 28.5603, 77.1617,
    array['Private Elevator','Power Backup','24/7 Security','Modular Kitchen','Landscaped Garden'],
    array['15 minutes to IGI Airport & Chanakyapuri','Stilt parking for 3 SUVs + servant quarter','VRV air-conditioning throughout']
  ),
  (
    'banjara-hills-kbr-park-ridge-hyderabad',
    'Banjara Hills KBR Park Ridge Corner Suite',
    'A serene 3 BHK corner residence bordering KBR National Park''s green canopy in Banjara Hills. Designed with natural granite accents, wide sit-out decks, and refined acoustic insulation.',
    34000000, 'sale', 'apartment', 'sold', false,
    3, 3, 2780, null, 2021, 2,
    13500, 52000, 'North-East', 'Semi-Furnished', true,
    'Road No. 12, Banjara Hills', 'Banjara Hills', 'Hyderabad', 'Telangana', '500034', 17.4156, 78.4347,
    array['Private Gym','Power Backup','24/7 Security','Modular Kitchen'],
    array['Adjacent to KBR National Park walking trails','Corner unit with 3-side natural ventilation','Recently closed by HavenKey Private Client Desk']
  )
  on conflict (slug) do nothing
  returning id, slug
)
insert into public.property_images (property_id, url, caption, sort_order, is_primary)
select p.id, img.url, img.caption, img.sort_order, img.is_primary
from inserted p
join (
  values
    ('worli-sea-face-duplex-penthouse', 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80', 'Grand Living & Sea-Facing Deck', 1, true),
    ('worli-sea-face-duplex-penthouse', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80', 'Double-Height Lounge', 2, false),
    ('worli-sea-face-duplex-penthouse', 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1400&q=80', 'Chef''s Marble Kitchen', 3, false),
    ('worli-sea-face-duplex-penthouse', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80', 'Primary Suite', 4, false),
    ('worli-sea-face-duplex-penthouse', 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1400&q=80', 'Evening Terrace Pool', 5, false),

    ('pali-hill-heritage-terrace-bandra', 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1400&q=80', 'Sunlit Living Room', 1, true),
    ('pali-hill-heritage-terrace-bandra', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=80', 'Dining & Teak Millwork', 2, false),
    ('pali-hill-heritage-terrace-bandra', 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1400&q=80', 'Minimalist Kitchen', 3, false),
    ('pali-hill-heritage-terrace-bandra', 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1400&q=80', 'Master Bedroom', 4, false),
    ('pali-hill-heritage-terrace-bandra', 'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=1400&q=80', 'Tree-Lined Balcony', 5, false),

    ('indiranagar-courtyard-villa-bengaluru', 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1400&q=80', 'Courtyard & Pool Elevation', 1, true),
    ('indiranagar-courtyard-villa-bengaluru', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80', 'Indoor-Outdoor Living', 2, false),
    ('indiranagar-courtyard-villa-bengaluru', 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1400&q=80', 'Island Kitchen', 3, false),
    ('indiranagar-courtyard-villa-bengaluru', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=80', 'Minimalist Staircase', 4, false),
    ('indiranagar-courtyard-villa-bengaluru', 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1400&q=80', 'Upper Deck Suite', 5, false),

    ('sadashivanagar-canopy-bungalow-bengaluru', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80', 'Front Lawn & Facade', 1, true),
    ('sadashivanagar-canopy-bungalow-bengaluru', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80', 'Formal Drawing Room', 2, false),
    ('sadashivanagar-canopy-bungalow-bengaluru', 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80', 'Rear Patio & Pool', 3, false),
    ('sadashivanagar-canopy-bungalow-bengaluru', 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1400&q=80', 'Gourmet Kitchen', 4, false),

    ('dlf-golf-course-road-sky-suite-gurugram', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80', 'Golf-Facing Living Salon', 1, true),
    ('dlf-golf-course-road-sky-suite-gurugram', 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1400&q=80', 'Dining & Bar Lounge', 2, false),
    ('dlf-golf-course-road-sky-suite-gurugram', 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1400&q=80', 'Principal Bedroom Suite', 3, false),
    ('dlf-golf-course-road-sky-suite-gurugram', 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1400&q=80', 'Show Kitchen', 4, false),

    ('jubilee-hills-limestone-pool-villa-hyderabad', 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80', 'Poolside Living Pavilion', 1, true),
    ('jubilee-hills-limestone-pool-villa-hyderabad', 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1400&q=80', 'Twilight Villa Facade', 2, false),
    ('jubilee-hills-limestone-pool-villa-hyderabad', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=80', 'Double-Height Dining', 3, false),
    ('jubilee-hills-limestone-pool-villa-hyderabad', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80', 'Garden Lounge', 4, false),

    ('assagao-laterite-courtyard-estate-goa', 'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=1400&q=80', 'Tropical Courtyard & Pool', 1, true),
    ('assagao-laterite-courtyard-estate-goa', 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1400&q=80', 'Lime-Plaster Living Room', 2, false),
    ('assagao-laterite-courtyard-estate-goa', 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1400&q=80', 'Artisanal Kitchen', 3, false),
    ('assagao-laterite-courtyard-estate-goa', 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1400&q=80', 'Canopy Bedroom', 4, false),

    ('koregaon-park-botanical-penthouse-pune', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=80', 'Open-Plan Living & Terrace', 1, true),
    ('koregaon-park-botanical-penthouse-pune', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80', 'Sunlit Lounge', 2, false),
    ('koregaon-park-botanical-penthouse-pune', 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1400&q=80', 'Modern Kitchen', 3, false),
    ('koregaon-park-botanical-penthouse-pune', 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1400&q=80', 'Master Suite', 4, false),

    ('boat-club-road-verandah-bungalow-chennai', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80', 'Bungalow Exterior & Lawn', 1, true),
    ('boat-club-road-verandah-bungalow-chennai', 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1400&q=80', 'Living Verandah', 2, false),
    ('boat-club-road-verandah-bungalow-chennai', 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1400&q=80', 'Kitchen & Pantry', 3, false),
    ('boat-club-road-verandah-bungalow-chennai', 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1400&q=80', 'Guest Suite', 4, false),

    ('whitefield-palm-meadows-townhouse-bengaluru', 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1400&q=80', 'Townhouse Living Area', 1, true),
    ('whitefield-palm-meadows-townhouse-bengaluru', 'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=1400&q=80', 'Backyard Patio', 2, false),
    ('whitefield-palm-meadows-townhouse-bengaluru', 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1400&q=80', 'Kitchen', 3, false),
    ('whitefield-palm-meadows-townhouse-bengaluru', 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1400&q=80', 'Primary Bedroom', 4, false),

    ('lower-parel-skyline-loft-mumbai-rent', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80', '46th Floor Living Room', 1, true),
    ('lower-parel-skyline-loft-mumbai-rent', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=80', 'Dining Area', 2, false),
    ('lower-parel-skyline-loft-mumbai-rent', 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1400&q=80', 'Master Bedroom', 3, false),
    ('lower-parel-skyline-loft-mumbai-rent', 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1400&q=80', 'Modular Kitchen', 4, false),

    ('koramangala-minimalist-duplex-bengaluru-rent', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=80', 'Warm Minimalist Living', 1, true),
    ('koramangala-minimalist-duplex-bengaluru-rent', 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1400&q=80', 'Lounge & Balcony', 2, false),
    ('koramangala-minimalist-duplex-bengaluru-rent', 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1400&q=80', 'Kitchenette & Island', 3, false),
    ('koramangala-minimalist-duplex-bengaluru-rent', 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1400&q=80', 'Bedroom Suite', 4, false),

    ('vasant-vihar-diplomatic-floor-new-delhi-rent', 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1400&q=80', 'Formal Drawing & Dining', 1, true),
    ('vasant-vihar-diplomatic-floor-new-delhi-rent', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80', 'Family Lounge', 2, false),
    ('vasant-vihar-diplomatic-floor-new-delhi-rent', 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1400&q=80', 'Master Bedroom', 3, false),
    ('vasant-vihar-diplomatic-floor-new-delhi-rent', 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1400&q=80', 'Kitchen', 4, false),

    ('banjara-hills-kbr-park-ridge-hyderabad', 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1400&q=80', 'Living & Dining', 1, true),
    ('banjara-hills-kbr-park-ridge-hyderabad', 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1400&q=80', 'Corner Lounge', 2, false),
    ('banjara-hills-kbr-park-ridge-hyderabad', 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1400&q=80', 'Suite', 3, false)
) as img(slug, url, caption, sort_order, is_primary)
  on p.slug = img.slug;
