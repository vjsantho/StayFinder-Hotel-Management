const pool = require('./db');

const initialHotels = [
  {
    title: 'Azure Bay Beach Resort',
    description:
      'Wake up to ocean views, a private sandy shoreline, infinity swimming pool, and complimentary breakfast buffet near the marina.',
    latitude: 15.2993,
    longitude: 74.124,
    price: 185,
    category: 'Beach Resorts',
    hotel_type: 'Resort & Spa',
    rating: 4.8,
    review_count: 154,
    image_path: '/images/hotel-beach.jpg',
  },
  {
    title: 'Metro Grand City Hotel',
    description:
      'Modern business and family hotel in the downtown district with rooftop dining, high-speed Wi-Fi, and easy metro station access.',
    latitude: 12.9716,
    longitude: 77.5946,
    price: 120,
    category: 'Business Stays',
    hotel_type: 'Business Hotel',
    rating: 4.2,
    review_count: 98,
    image_path: '/images/hotel-city.jpg',
  },
  {
    title: 'Pinewood Mountain Lodge',
    description:
      'Peaceful hillside retreat surrounded by pine forests, cozy fireplace suites, guided nature trails, and panoramic valley views.',
    latitude: 32.2432,
    longitude: 77.1892,
    price: 145,
    category: 'Mountain Lodges',
    hotel_type: 'Villa & Suite',
    rating: 4.6,
    review_count: 112,
    image_path: '/images/hotel-mountain.jpg',
  },
  {
    title: 'Sapphire Suite Boutique',
    description:
      'Spacious executive suites designed in crisp blue and white tones with spa access, 24-hour room service, and city skyline balconies.',
    latitude: 19.076,
    longitude: 72.8777,
    price: 240,
    category: 'City Boutique',
    hotel_type: 'Boutique Hotel',
    rating: 4.7,
    review_count: 186,
    image_path: '/images/hotel-suite.jpg',
  },
  {
    title: 'Royal Courtyard Heritage Palace',
    description:
      'Restored sandstone mansion blending classic arched architecture with modern suites, manicured courtyard gardens, and fine dining.',
    latitude: 26.9124,
    longitude: 75.7873,
    price: 260,
    category: 'Heritage Hotels',
    hotel_type: 'Boutique Hotel',
    rating: 4.9,
    review_count: 230,
    image_path: '/images/hotel-heritage.jpg',
  },
  {
    title: 'Emerald Palms Private Villa',
    description:
      'Secluded tropical villa featuring a private plunge pool, teak sun deck, outdoor lounge, and personalized butler service.',
    latitude: 9.9312,
    longitude: 76.2673,
    price: 340,
    category: 'Beach Resorts',
    hotel_type: 'Villa & Suite',
    rating: 4.9,
    review_count: 164,
    image_path: '/images/hotel-villa.jpg',
  },
  {
    title: 'Coral Cove Seaside Inn',
    description:
      'Coastal getaway just steps from the boardwalk, featuring bright rooms, bike rentals, and sunset terrace seating.',
    latitude: 13.0827,
    longitude: 80.2707,
    price: 95,
    category: 'Beach Resorts',
    hotel_type: 'Boutique Hotel',
    rating: 3.6,
    review_count: 73,
    image_path: '/images/hotel-beach.jpg',
  },
  {
    title: 'Skyline Plaza Residency',
    description:
      'Convenient central stay close to shopping centers and tech parks, offering gym facilities, conference rooms, and airport shuttle.',
    latitude: 17.385,
    longitude: 78.4867,
    price: 110,
    category: 'Business Stays',
    hotel_type: 'Business Hotel',
    rating: 3.9,
    review_count: 88,
    image_path: '/images/hotel-city.jpg',
  },
  {
    title: 'Alpine Crest Eco Retreat',
    description:
      'Sustainable highland resort with heated outdoor pool, wellness spa, organic local restaurant, and sunrise viewpoints.',
    latitude: 31.1048,
    longitude: 77.1734,
    price: 295,
    category: 'Eco Retreats',
    hotel_type: 'Resort & Spa',
    rating: 4.7,
    review_count: 141,
    image_path: '/images/hotel-mountain.jpg',
  },
  {
    title: 'Harborview Executive Towers',
    description:
      'Upscale business tower offering ergonomic workspaces, express check-in, executive lounge breakfast, and high-speed fiber internet.',
    latitude: 22.5726,
    longitude: 88.3639,
    price: 165,
    category: 'Business Stays',
    hotel_type: 'Business Hotel',
    rating: 4.3,
    review_count: 129,
    image_path: '/images/hotel-city.jpg',
  },
  {
    title: 'Amber Fort Haveli Stay',
    description:
      'Boutique heritage property with carved jharokha balconies, rooftop candlelit dining, and cultural evening performances.',
    latitude: 24.5854,
    longitude: 73.7125,
    price: 215,
    category: 'Heritage Hotels',
    hotel_type: 'Boutique Hotel',
    rating: 4.6,
    review_count: 178,
    image_path: '/images/hotel-heritage.jpg',
  },
  {
    title: 'Silver Mist Chalet & Villas',
    description:
      'Scenic hillside villas featuring private balconies, wooden interiors, bonfire evenings, and misty mountain views.',
    latitude: 11.4102,
    longitude: 76.695,
    price: 190,
    category: 'Mountain Lodges',
    hotel_type: 'Villa & Suite',
    rating: 4.4,
    review_count: 95,
    image_path: '/images/hotel-villa.jpg',
  },
  {
    title: 'Bluewater Lagoon Wellness Spa',
    description:
      'Tranquil waterfront spa resort offering Ayurvedic therapies, yoga pavilion, infinity pool, and serene backwater views.',
    latitude: 9.4981,
    longitude: 76.3388,
    price: 380,
    category: 'Eco Retreats',
    hotel_type: 'Resort & Spa',
    rating: 4.8,
    review_count: 205,
    image_path: '/images/hotel-beach.jpg',
  },
  {
    title: 'Crestline Corporate Suites',
    description:
      'Modern mid-town business hotel tailored for extended stays, with kitchenette suites, co-working lobby, and fitness studio.',
    latitude: 28.6139,
    longitude: 77.209,
    price: 155,
    category: 'City Boutique',
    hotel_type: 'Business Hotel',
    rating: 4.1,
    review_count: 67,
    image_path: '/images/hotel-suite.jpg',
  },
  {
    title: 'Golden Horizon Oceanfront Suites',
    description:
      'Watch golden-hour sunsets from wraparound sea balconies with heated saltwater pool, beach cabanas, and coastal seafood dining.',
    latitude: 15.4909,
    longitude: 73.8278,
    price: 275,
    category: 'Beach Resorts',
    hotel_type: 'Resort & Spa',
    rating: 4.9,
    review_count: 248,
    image_path: '/images/hotel-beach.jpg',
  },
  {
    title: 'Cedar Valley Timber Lodge',
    description:
      'Warm mountain sanctuary tucked beneath tall deodar cedars with outdoor fire pits, herbal tea lounge, and Valley trekking guides.',
    latitude: 30.4598,
    longitude: 78.0644,
    price: 160,
    category: 'Mountain Lodges',
    hotel_type: 'Boutique Hotel',
    rating: 4.3,
    review_count: 84,
    image_path: '/images/hotel-mountain.jpg',
  },
  {
    title: 'Veranda Park Boutique Hotel',
    description:
      'Sunlit city boutique stay overlooking leafy avenues with artisan coffee bar, minimalist rooms, and art gallery courtyard.',
    latitude: 18.5204,
    longitude: 73.8567,
    price: 135,
    category: 'City Boutique',
    hotel_type: 'Boutique Hotel',
    rating: 4.0,
    review_count: 62,
    image_path: '/images/hotel-suite.jpg',
  },
  {
    title: 'Maharaja Sandstone Retreat',
    description:
      'Grand heritage residence featuring hand-carved arches, tranquil fountain lawns, traditional hospitality, and sunset rooftop dining.',
    latitude: 26.2389,
    longitude: 73.0243,
    price: 310,
    category: 'Heritage Hotels',
    hotel_type: 'Resort & Spa',
    rating: 4.8,
    review_count: 192,
    image_path: '/images/hotel-heritage.jpg',
  },
  {
    title: 'Quiet Palms Garden Villas',
    description:
      'Private garden villas surrounded by coconut groves and lotus ponds, offering outdoor soaking tubs and organic farm breakfast.',
    latitude: 11.9416,
    longitude: 79.8083,
    price: 225,
    category: 'Eco Retreats',
    hotel_type: 'Villa & Suite',
    rating: 4.5,
    review_count: 118,
    image_path: '/images/hotel-villa.jpg',
  },
  {
    title: 'Apex Meridian Business Hub',
    description:
      'Sleek downtown hotel beside the financial district with soundproof meeting pods, 24-hour gym, and express airport transfers.',
    latitude: 23.0225,
    longitude: 72.5714,
    price: 140,
    category: 'Business Stays',
    hotel_type: 'Business Hotel',
    rating: 3.7,
    review_count: 54,
    image_path: '/images/hotel-city.jpg',
  },
  {
    title: 'Sunset Cliffside Bay Resort',
    description:
      'Perched above quiet turquoise coves with clifftop infinity pool, spa cabanas, yoga deck, and private sunset dining.',
    latitude: 8.7379,
    longitude: 76.7163,
    price: 290,
    category: 'Beach Resorts',
    hotel_type: 'Resort & Spa',
    rating: 4.7,
    review_count: 173,
    image_path: '/images/hotel-beach.jpg',
  },
  {
    title: 'Snowpeak Serenity Chalets',
    description:
      'Cozy alpine chalets facing snow-dusted peaks with heated floors, panoramic reading nooks, and warm fireplace lounges.',
    latitude: 27.041,
    longitude: 88.2663,
    price: 205,
    category: 'Mountain Lodges',
    hotel_type: 'Villa & Suite',
    rating: 4.4,
    review_count: 109,
    image_path: '/images/hotel-mountain.jpg',
  },
  {
    title: 'Marina Breeze Boutique Stay',
    description:
      'Bright waterfront boutique rooms steps from harbor promenades, offering complimentary bicycles and sunlit breakfast terrace.',
    latitude: 17.6868,
    longitude: 83.2185,
    price: 118,
    category: 'City Boutique',
    hotel_type: 'Boutique Hotel',
    rating: 3.4,
    review_count: 45,
    image_path: '/images/hotel-suite.jpg',
  },
  {
    title: 'Deccan Courtyard Palace',
    description:
      'Historic stone-arched palace hotel with tranquil colonnades, heritage library, evening sitar music, and royal suite interiors.',
    latitude: 12.2958,
    longitude: 76.6394,
    price: 250,
    category: 'Heritage Hotels',
    hotel_type: 'Boutique Hotel',
    rating: 4.5,
    review_count: 136,
    image_path: '/images/hotel-heritage.jpg',
  },
  {
    title: 'Whispering Bamboo Eco Villas',
    description:
      'Solar-powered forest villas built with natural teak and bamboo, featuring rain showers, nature trails, and birdwatching decks.',
    latitude: 11.6854,
    longitude: 76.132,
    price: 245,
    category: 'Eco Retreats',
    hotel_type: 'Villa & Suite',
    rating: 4.6,
    review_count: 127,
    image_path: '/images/hotel-villa.jpg',
  },
  {
    title: 'TechPark Grand Residency',
    description:
      'Contemporary executive hotel near major IT campuses featuring smart TVs, high-speed dual Wi-Fi, and late-night room service.',
    latitude: 11.0168,
    longitude: 76.9558,
    price: 105,
    category: 'Business Stays',
    hotel_type: 'Business Hotel',
    rating: 2.8,
    review_count: 31,
    image_path: '/images/hotel-city.jpg',
  },
  {
    title: 'Turquoise Shore Resort & Spa',
    description:
      'All-suite coastal resort with lagoon-style pools, oceanfront spa treatments, paddleboarding, and breezy seaside lounges.',
    latitude: 11.6234,
    longitude: 92.7265,
    price: 365,
    category: 'Beach Resorts',
    hotel_type: 'Resort & Spa',
    rating: 4.8,
    review_count: 214,
    image_path: '/images/hotel-beach.jpg',
  },
  {
    title: 'Cloudline Meadow Lodge',
    description:
      'Peaceful ridge-top lodge overlooking misty tea gardens and valleys with wood-paneled rooms, sunrise deck, and guided hikes.',
    latitude: 10.0889,
    longitude: 77.0595,
    price: 175,
    category: 'Mountain Lodges',
    hotel_type: 'Boutique Hotel',
    rating: 4.2,
    review_count: 91,
    image_path: '/images/hotel-mountain.jpg',
  },
  {
    title: 'Saffron Arch Heritage Inn',
    description:
      'Charming heritage courtyard hotel with hand-painted alcoves, sunlit verandas, local culinary workshops, and quiet garden seating.',
    latitude: 25.3176,
    longitude: 82.9739,
    price: 170,
    category: 'Heritage Hotels',
    hotel_type: 'Boutique Hotel',
    rating: 3.5,
    review_count: 58,
    image_path: '/images/hotel-heritage.jpg',
  },
  {
    title: 'Stillwater Sanctuary Villas',
    description:
      'Intimate wellness villas beside a calm lake with meditation deck, plunge pools, organic dining, and zero-plastic eco living.',
    latitude: 12.4244,
    longitude: 75.7382,
    price: 320,
    category: 'Eco Retreats',
    hotel_type: 'Villa & Suite',
    rating: 4.9,
    review_count: 199,
    image_path: '/images/hotel-villa.jpg',
  },
];

async function seedHotels() {
  try {
    const existingResult = await pool.query('SELECT title FROM hotels');
    const existingTitles = new Set(existingResult.rows.map((row) => row.title));

    const insertQuery = `
      INSERT INTO hotels (title, description, latitude, longitude, price, category, hotel_type, rating, review_count, image_path)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    `;

    const updateRatingQuery = `
      UPDATE hotels
      SET rating = $1, review_count = $2
      WHERE title = $3
    `;

    let addedCount = 0;
    for (const hotel of initialHotels) {
      if (existingTitles.has(hotel.title)) {
        await pool.query(updateRatingQuery, [hotel.rating, hotel.review_count, hotel.title]);
        continue;
      }
      await pool.query(insertQuery, [
        hotel.title,
        hotel.description,
        hotel.latitude,
        hotel.longitude,
        hotel.price,
        hotel.category,
        hotel.hotel_type,
        hotel.rating,
        hotel.review_count,
        hotel.image_path,
      ]);
      addedCount += 1;
    }

    const totalResult = await pool.query('SELECT COUNT(*)::int AS count FROM hotels');
    console.log(
      `Added ${addedCount} new hotels and synced ratings. Total hotels in PostgreSQL: ${totalResult.rows[0].count}.`
    );
  } catch (error) {
    console.error('Failed to seed hotels:', error.message || error.code);
  } finally {
    await pool.end();
  }
}

seedHotels();
