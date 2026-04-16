import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { waUrl } from '../lib/whatsapp.js'

const DESTINATIONS = [
  { id: 1, name: 'Maldives', country: 'Indian Ocean', region: 'Asia', region_label: 'Indian Ocean',
    image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=1600&q=80',
    images: ['https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&q=80','https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800&q=80','https://images.unsplash.com/photo-1540202404-a2f29564651e?w=800&q=80','https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80'],
    price: 207499, rating: 4.9, packages: 18, season: 'Nov-Apr',
    tags: ['Honeymoon', 'Luxury', 'Snorkeling'],
    desc: 'Paradise of turquoise atolls and overwater villas',
    about: 'The Maldives is a tropical nation in the Indian Ocean composed of 26 ring-shaped atolls made up of more than 1,000 coral islands. Known for its beaches, blue lagoons and extensive reefs, it is one of the world\'s most sought-after honeymoon and luxury travel destinations.',
    highlights: ['Overwater bungalows above crystal lagoons','World-class snorkeling and scuba diving','Pristine white-sand beaches','Vibrant coral reef ecosystems','Luxury spa and wellness retreats','Sunset dolphin cruises'],
    bestFor: ['Couples & Honeymoon','Luxury Travelers','Divers & Snorkelers'],
    climate: 'Tropical. Dry season Nov-Apr is ideal. Avg temp 28C year-round.',
    currency: 'Maldivian Rufiyaa (MVR). USD widely accepted.',
    language: 'Dhivehi. English spoken at all resorts.',
    visa: 'Free 30-day on-arrival visa for Indian passport holders.',
  },
  { id: 2, name: 'Bali', country: 'Indonesia', region: 'Asia', region_label: 'South-East Asia',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1600&q=80',
    images: ['https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80','https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b?w=800&q=80','https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=800&q=80','https://images.unsplash.com/photo-1555400038-63f5ba517a47?w=800&q=80'],
    price: 89499, rating: 4.8, packages: 24, season: 'Apr-Oct',
    tags: ['Spiritual', 'Adventure', 'Beaches'],
    desc: 'Island of Gods, temples, terraces and surf',
    about: 'Bali is an Indonesian island known for its forested volcanic mountains, iconic rice paddies, beaches and coral reefs. The island is home to religious sites such as cliffside Uluwatu Temple. Seminyak, Sanur and Nusa Dua are popular resort towns.',
    highlights: ['Tegallalang rice terraces at sunrise','Uluwatu Temple cliff sunset ceremony','Ubud Monkey Forest and art markets','World-class surf at Kuta and Canggu','Traditional Balinese cooking classes','Volcano trekking at Mount Batur'],
    bestFor: ['Solo Travelers','Spiritual Seekers','Surfers & Adventurers'],
    climate: 'Tropical. Dry season Apr-Oct. Avg temp 27C.',
    currency: 'Indonesian Rupiah (IDR). ATMs widely available.',
    language: 'Bahasa Indonesia. English spoken in tourist areas.',
    visa: 'Visa on arrival available for Indian passport holders.',
  },
  { id: 3, name: 'Santorini', country: 'Greece', region: 'Europe', region_label: 'Mediterranean',
    image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=1600&q=80',
    images: ['https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80','https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800&q=80','https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800&q=80','https://images.unsplash.com/photo-1601581875309-fafbf2d3ed3a?w=800&q=80'],
    price: 187499, rating: 4.9, packages: 12, season: 'Jun-Sep',
    tags: ['Romantic', 'Views', 'Wine'],
    desc: 'Whitewashed cliffs, blue domes and golden sunsets',
    about: 'Santorini is one of the Cyclades islands in the Aegean Sea. The whitewashed, cubiform houses of its two principal towns, Fira and Oia, cling to cliffs above an underwater caldera. Famous for its dramatic sunsets, volcanic beaches and local Assyrtiko wine.',
    highlights: ['Iconic Oia sunset over the caldera','Fira to Oia cliff-top hiking trail','Akrotiri ancient Minoan ruins','Volcanic black and red sand beaches','Local Assyrtiko wine tasting tours','Catamaran sailing around the caldera'],
    bestFor: ['Couples & Honeymoon','Wine Lovers','Photographers'],
    climate: 'Mediterranean. Hot dry summers Jun-Sep. Avg temp 25C.',
    currency: 'Euro (EUR). Cards accepted everywhere.',
    language: 'Greek. English widely spoken.',
    visa: 'Schengen visa required for Indian passport holders.',
  },
  { id: 4, name: 'Kyoto', country: 'Japan', region: 'Asia', region_label: 'East Asia',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1600&q=80',
    images: ['https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&q=80','https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=800&q=80','https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800&q=80','https://images.unsplash.com/photo-1478436127897-769e1b3f0f36?w=800&q=80'],
    price: 289999, rating: 4.9, packages: 9, season: 'Mar-May, Oct-Nov',
    tags: ['Culture', 'Heritage', 'Food'],
    desc: 'Ancient temples framed in cherry blossom haze',
    about: 'Kyoto, once the capital of Japan, is famous for its numerous classical Buddhist temples, gardens, imperial palaces, Shinto shrines and traditional wooden houses. It is also known for formal traditions such as kaiseki dining and geisha entertainers.',
    highlights: ['Fushimi Inari thousands of torii gates','Arashiyama bamboo grove at dawn','Geisha district of Gion at dusk','Kinkaku-ji Golden Pavilion','Traditional tea ceremony experience','Cherry blossom season in Maruyama Park'],
    bestFor: ['Culture Enthusiasts','Foodies','History Lovers'],
    climate: 'Temperate. Spring (Mar-May) and Autumn (Oct-Nov) are best.',
    currency: 'Japanese Yen (JPY). Cash preferred.',
    language: 'Japanese. English signage in tourist areas.',
    visa: 'Visa required for Indian passport holders.',
  },
  { id: 5, name: 'Dubai', country: 'UAE', region: 'Middle East', region_label: 'Middle East',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1600&q=80',
    images: ['https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80','https://images.unsplash.com/photo-1518684079-3c830dcef090?w=800&q=80','https://images.unsplash.com/photo-1580674684081-7617fbf3d745?w=800&q=80','https://images.unsplash.com/photo-1526495124232-a04e1849168c?w=800&q=80'],
    price: 112499, rating: 4.7, packages: 21, season: 'Oct-Apr',
    tags: ['Shopping', 'Luxury', 'Family'],
    desc: 'Skyline of the future, soul of the desert',
    about: 'Dubai is a city and emirate in the UAE known for luxury shopping, ultramodern architecture and a lively nightlife scene. Burj Khalifa, an 830m-tall tower, dominates the skyscraper-filled skyline. At its foot lies Dubai Fountain, with jets and lights choreographed to music.',
    highlights: ['Burj Khalifa observation deck at sunset','Desert safari with dune bashing','Dubai Mall and Gold Souk shopping','Dhow cruise along Dubai Creek','Palm Jumeirah and Atlantis resort','Old Dubai spice and textile souks'],
    bestFor: ['Families','Shoppers','Luxury Travelers'],
    climate: 'Desert. Best Oct-Apr. Summers extremely hot (45C+).',
    currency: 'UAE Dirham (AED). Cards accepted everywhere.',
    language: 'Arabic. English widely spoken.',
    visa: 'Visa on arrival for Indian passport holders.',
  },
  { id: 6, name: 'Swiss Alps', country: 'Switzerland', region: 'Europe', region_label: 'Central Europe',
    image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=1600&q=80',
    images: ['https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800&q=80','https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80','https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80','https://images.unsplash.com/photo-1491555103944-7c647fd857e6?w=800&q=80'],
    price: 345999, rating: 4.8, packages: 11, season: 'Dec-Mar, Jun-Sep',
    tags: ['Adventure', 'Skiing', 'Nature'],
    desc: 'Snow peaks, emerald lakes and pure mountain air',
    about: 'The Swiss Alps form the major part of Switzerland and include some of the highest peaks in Europe. Known for world-class skiing in winter and spectacular hiking in summer, the Alps offer dramatic scenery, charming villages and pristine mountain lakes.',
    highlights: ['Jungfraujoch Top of Europe by train','Skiing in Zermatt under the Matterhorn','Lake Geneva and Montreux promenade','Interlaken adventure sports hub','Glacier Express scenic rail journey','Lucerne Chapel Bridge and old town'],
    bestFor: ['Adventure Seekers','Skiers','Nature Lovers'],
    climate: 'Alpine. Skiing Dec-Mar. Hiking Jun-Sep. Very cold winters.',
    currency: 'Swiss Franc (CHF). One of the most expensive destinations.',
    language: 'German, French, Italian. English widely spoken.',
    visa: 'Schengen visa required for Indian passport holders.',
  },
  { id: 7, name: 'Thailand', country: 'South-East Asia', region: 'Asia', region_label: 'South-East Asia',
    image: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=1600&q=80',
    images: ['https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=800&q=80','https://images.unsplash.com/photo-1506665531195-3566af2b4dfa?w=800&q=80','https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80','https://images.unsplash.com/photo-1519451241324-20b4ea2c4220?w=800&q=80'],
    price: 74999, rating: 4.7, packages: 28, season: 'Nov-Apr',
    tags: ['Budget', 'Food', 'Beaches'],
    desc: 'Temples, beaches and vibrant street life',
    about: 'Thailand is a Southeast Asian country known for tropical beaches, opulent royal palaces, ancient ruins and ornate temples. Bangkok is an ultramodern city with high-rise buildings and temples. The islands of Koh Samui, Phuket and Koh Phi Phi offer stunning beaches.',
    highlights: ['Grand Palace and Wat Phra Kaew in Bangkok','Phi Phi Islands crystal-clear waters','Chiang Mai night bazaar and temples','Floating markets of Damnoen Saduak','Full Moon Party on Koh Phangan','Elephant sanctuary experience in Chiang Rai'],
    bestFor: ['Budget Travelers','Foodies','Beach Lovers'],
    climate: 'Tropical. Cool dry season Nov-Apr is best. Avg temp 30C.',
    currency: 'Thai Baht (THB). ATMs everywhere.',
    language: 'Thai. English in tourist areas.',
    visa: 'Visa on arrival for Indian passport holders.',
  },
  { id: 8, name: 'Amalfi Coast', country: 'Italy', region: 'Europe', region_label: 'Mediterranean',
    image: 'https://images.unsplash.com/photo-1533587851505-d119e13fa0d7?w=1600&q=80',
    images: ['https://images.unsplash.com/photo-1533587851505-d119e13fa0d7?w=800&q=80','https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=800&q=80','https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800&q=80','https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=800&q=80'],
    price: 212499, rating: 4.8, packages: 8, season: 'May-Sep',
    tags: ['Scenic', 'Romantic', 'Food'],
    desc: 'Cliff villages clinging above cobalt seas',
    about: 'The Amalfi Coast is a stretch of coastline in southern Italy overlooking the Tyrrhenian Sea. It is a UNESCO World Heritage Site and one of Italy\'s most popular tourist destinations, known for its dramatic cliffs, colorful villages and fresh seafood.',
    highlights: ['Positano pastel-colored cliffside village','Path of the Gods hiking trail','Ravello Villa Rufolo gardens','Limoncello tasting in Amalfi town','Boat tour to Grotta dello Smeraldo','Pompeii ancient ruins day trip'],
    bestFor: ['Couples','Foodies','Scenic Drivers'],
    climate: 'Mediterranean. Hot sunny summers May-Sep. Avg temp 26C.',
    currency: 'Euro (EUR). Cards accepted.',
    language: 'Italian. English in tourist areas.',
    visa: 'Schengen visa required for Indian passport holders.',
  },
  { id: 9, name: 'Rajasthan', country: 'India', region: 'Asia', region_label: 'South Asia',
    image: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600&q=80',
    images: ['https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800&q=80','https://images.unsplash.com/photo-1477587458883-47145ed94245?w=800&q=80','https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800&q=80','https://images.unsplash.com/photo-1587474260584-136574528ed5?w=800&q=80'],
    price: 65499, rating: 4.6, packages: 18, season: 'Oct-Mar',
    tags: ['Heritage', 'Culture', 'Forts'],
    desc: 'Royal forts, desert dunes and Mughal splendour',
    about: 'Rajasthan is India\'s largest state by area, home to the Thar Desert and known for its majestic forts, palaces and vibrant culture. The state offers a rich tapestry of royal heritage, colorful festivals and wildlife sanctuaries.',
    highlights: ['Amber Fort and Jaipur Pink City','Jaisalmer golden fort in the Thar Desert','Camel safari at Sam Sand Dunes','Udaipur City Palace and Lake Pichola','Pushkar Camel Fair (November)','Ranthambore National Park tiger safari'],
    bestFor: ['History Buffs','Culture Seekers','Wildlife Enthusiasts'],
    climate: 'Arid. Best Oct-Mar. Summers very hot (45C+).',
    currency: 'Indian Rupee (INR).',
    language: 'Hindi, Rajasthani. English in tourist areas.',
    visa: 'No visa required for Indian citizens.',
  },
  { id: 10, name: 'New Zealand', country: 'Oceania', region: 'Oceania', region_label: 'Oceania',
    image: 'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?w=1600&q=80',
    images: ['https://images.unsplash.com/photo-1507699622108-4be3abd695ad?w=800&q=80','https://images.unsplash.com/photo-1469521669194-babb45599def?w=800&q=80','https://images.unsplash.com/photo-1508193638397-1c4234db14d8?w=800&q=80','https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=800&q=80'],
    price: 389999, rating: 4.9, packages: 7, season: 'Dec-Feb',
    tags: ['Adventure', 'Nature', 'Hiking'],
    desc: 'Fjords, volcanoes and untouched wilderness',
    about: 'New Zealand is an island country in the southwestern Pacific Ocean known for its dramatic landscapes, adventure sports and Maori culture. The South Island features fjords, glaciers and the Southern Alps, while the North Island has geothermal wonders and rolling hills.',
    highlights: ['Milford Sound fjord cruise','Tongariro Alpine Crossing volcanic trek','Hobbiton movie set in Matamata','Queenstown bungee jumping and skydiving','Franz Josef Glacier heli-hike','Bay of Islands sailing and dolphins'],
    bestFor: ['Adventure Seekers','Hikers','Nature Photographers'],
    climate: 'Temperate. Summer Dec-Feb in Southern Hemisphere.',
    currency: 'New Zealand Dollar (NZD).',
    language: 'English, Maori.',
    visa: 'Visa required for Indian passport holders.',
  },
  { id: 11, name: 'Morocco', country: 'North Africa', region: 'Middle East', region_label: 'North Africa',
    image: 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=1600&q=80',
    images: ['https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800&q=80','https://images.unsplash.com/photo-1552688468-d87e6f7a58a2?w=800&q=80','https://images.unsplash.com/photo-1535492211993-97992928549d?w=800&q=80','https://images.unsplash.com/photo-1512632578888-169bbbc64f33?w=800&q=80'],
    price: 98499, rating: 4.6, packages: 10, season: 'Mar-May, Sep-Nov',
    tags: ['Culture', 'Desert', 'Food'],
    desc: 'Ancient medinas, riads and golden Saharan dunes',
    about: 'Morocco is a North African country bordering the Atlantic Ocean and Mediterranean Sea, distinguished by its Berber, Arabian and European cultural influences. Marrakech\'s medina offers entertainment in its Djemaa el-Fna square and souks selling ceramics, jewelry and metal lanterns.',
    highlights: ['Marrakech Djemaa el-Fna square at night','Sahara Desert camel trek and camp','Fes el-Bali ancient medina labyrinth','Chefchaouen blue city photography','Atlas Mountains Berber village trek','Essaouira coastal medina and ramparts'],
    bestFor: ['Culture Seekers','Photographers','Foodies'],
    climate: 'Varied. Spring and Autumn ideal. Sahara very hot in summer.',
    currency: 'Moroccan Dirham (MAD).',
    language: 'Arabic, Berber, French. English in tourist areas.',
    visa: 'Visa required for Indian passport holders.',
  },
  { id: 12, name: 'Patagonia', country: 'Argentina & Chile', region: 'Americas', region_label: 'South America',
    image: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1600&q=80',
    images: ['https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80','https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80','https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&q=80','https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80'],
    price: 412999, rating: 4.8, packages: 5, season: 'Nov-Mar',
    tags: ['Extreme', 'Hiking', 'Nature'],
    desc: 'The end of the world, the beginning of wonder',
    about: 'Patagonia is a sparsely populated region at the southern end of South America, shared by Argentina and Chile. Known for dramatic landscapes including the Andes mountains, glaciers, pampas and grasslands. It is the ultimate destination for extreme trekking and wildlife encounters.',
    highlights: ['Torres del Paine W Trek (5 days)','Perito Moreno Glacier walk-on experience','Los Glaciares National Park','Ushuaia southernmost city on Earth','Fitz Roy mountain sunrise at El Chalten','Whale watching in Peninsula Valdes'],
    bestFor: ['Extreme Trekkers','Wildlife Enthusiasts','Photographers'],
    climate: 'Subpolar. Best Nov-Mar. Extremely windy year-round.',
    currency: 'Argentine Peso / Chilean Peso.',
    language: 'Spanish.',
    visa: 'Visa required for Indian passport holders.',
  },
]

const INFO_ITEMS = [
  { label: 'Best Season', key: 'season', icon: 'Sun' },
  { label: 'Climate', key: 'climate', icon: 'Cloud' },
  { label: 'Currency', key: 'currency', icon: 'Coin' },
  { label: 'Language', key: 'language', icon: 'Chat' },
  { label: 'Visa', key: 'visa', icon: 'Doc' },
]

export default function DestinationDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dest = DESTINATIONS.find((d) => d.id === Number(id))
  const [activeImg, setActiveImg] = useState(null)
  const [wishlist, setWishlist] = useState(false)

  if (!dest) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white">
        <div className="text-5xl mb-4">404</div>
        <p className="text-gray-500 mb-6">Destination not found.</p>
        <button onClick={() => navigate('/destinations')} className="px-6 py-3 rounded-full bg-[#351823] text-white font-bold text-sm hover:bg-[#2a1219] transition-colors">
          Back to Destinations
        </button>
      </div>
    )
  }

  const others = DESTINATIONS.filter((d) => d.id !== dest.id && d.region === dest.region).slice(0, 3)

  return (
    <div className="bg-white min-h-screen">

      {/* TOP NAV */}
      <div className="sticky top-16 z-30 bg-white/90 backdrop-blur-md border-b border-gray-100 px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button onClick={() => navigate('/destinations')} className="flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-gray-900 transition-colors">
            <span className="text-lg">←</span> All Destinations
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setWishlist((w) => !w)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold border transition-all ${wishlist ? 'bg-red-50 border-red-200 text-red-500' : 'border-gray-200 text-gray-600 hover:border-gray-400'}`}
            >
              {wishlist ? '♥' : '♡'} Save
            </button>
            <button
              onClick={() => navigate('/search')}
              className="px-5 py-2 rounded-full bg-[#351823] text-white text-sm font-bold hover:bg-[#2a1219] transition-colors"
            >
              View Packages →
            </button>
          </div>
        </div>
      </div>

      {/* DYNAMIC TOP IMAGE GALLERY (Grid or Slider) */}
      <section className="max-w-7xl mx-auto px-6 pt-6 pb-0">
        {activeImg !== null ? (
          <div className="relative w-full h-[420px] rounded-2xl overflow-hidden bg-gray-50 flex items-center justify-center animate-in fade-in group">
            <button onClick={() => setActiveImg(null)} className="absolute top-4 right-4 text-gray-700 hover:text-black p-2.5 bg-white/90 hover:bg-white shadow-md backdrop-blur-md rounded-full transition-all z-20" title="Close Gallery">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
            <button onClick={() => setActiveImg((prev) => (prev > 0 ? prev - 1 : dest.images.length - 1))} className="absolute left-4 text-gray-900 hover:text-black p-3.5 bg-white/90 hover:bg-white shadow-lg backdrop-blur-md rounded-full transition-all z-10 shrink-0">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
            </button>
            <img 
               src={dest.images[activeImg]} 
               alt={`${dest.name} gallery`} 
               className="w-full h-full object-cover transition-opacity duration-300" 
            />
            <button onClick={() => setActiveImg((prev) => (prev < dest.images.length - 1 ? prev + 1 : 0))} className="absolute right-4 text-gray-900 hover:text-black p-3.5 bg-white/90 hover:bg-white shadow-lg backdrop-blur-md rounded-full transition-all z-10 shrink-0">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-5 py-2 bg-black/60 backdrop-blur-md rounded-full text-white text-xs font-bold tracking-widest z-10">
              {activeImg + 1} / {dest.images.length}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-4 grid-rows-2 gap-2 h-[420px] rounded-2xl overflow-hidden animate-in fade-in">
            <div className="col-span-2 row-span-2 relative cursor-pointer group" onClick={() => setActiveImg(0)}>
              <img src={dest.images[0]} alt={dest.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
            </div>
            {dest.images.slice(1).map((img, i) => (
              <div key={i} className={`relative cursor-pointer group overflow-hidden ${i === 2 ? 'col-span-2' : ''}`} onClick={() => setActiveImg(i + 1)}>
                <img src={img} alt={`${dest.name} ${i + 2}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
                {i === 2 && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <span className="text-white font-bold text-sm">+{dest.images.length} Photos</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* MAIN CONTENT */}
      <section className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-3 gap-10">

        {/* LEFT COLUMN */}
        <div className="lg:col-span-2 space-y-10">

          {/* Title block */}
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {dest.tags.map((t) => (
                <span key={t} className="bg-[#351823]/10 text-[#351823] text-xs font-bold px-3 py-1 rounded-full">{t}</span>
              ))}
              <span className="bg-gray-100 text-gray-500 text-xs font-semibold px-3 py-1 rounded-full">{dest.region_label}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-2">{dest.name}</h1>
            <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
              <span className="flex items-center gap-1">
                <span className="text-[#351823]">&#9679;</span> {dest.country}
              </span>
              <span className="flex items-center gap-1">
                <span className="text-amber-400">&#9733;</span> {dest.rating} rating
              </span>
              <span className="flex items-center gap-1">
                <span className="text-green-500">&#10003;</span> {dest.packages} packages
              </span>
            </div>
            <p className="text-gray-600 text-base leading-relaxed max-w-2xl">{dest.about}</p>
          </div>

          {/* Highlights */}
          <div>
            <h2 className="text-xl font-black text-gray-900 mb-5">Top Highlights</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {dest.highlights.map((h, i) => (
                <div key={i} className="flex items-start gap-3 bg-gray-50 rounded-xl p-4">
                  <div className="w-6 h-6 rounded-full bg-[#351823] text-white flex items-center justify-center text-xs font-black flex-shrink-0 mt-0.5">
                    {i + 1}
                  </div>
                  <p className="text-gray-700 text-sm leading-relaxed">{h}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Best For */}
          <div>
            <h2 className="text-xl font-black text-gray-900 mb-4">Best For</h2>
            <div className="flex flex-wrap gap-3">
              {dest.bestFor.map((b) => (
                <div key={b} className="flex items-center gap-2 bg-green-50 border border-green-100 rounded-xl px-4 py-2.5">
                  <span className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                  <span className="text-green-800 text-sm font-semibold">{b}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Travel Info */}
          <div>
            <h2 className="text-xl font-black text-gray-900 mb-5">Travel Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-2xl p-5">
                <div className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-1">Best Season</div>
                <div className="text-gray-800 text-sm font-semibold">{dest.season}</div>
              </div>
              <div className="bg-amber-50 rounded-2xl p-5">
                <div className="text-xs font-bold text-amber-500 uppercase tracking-widest mb-1">Climate</div>
                <div className="text-gray-800 text-sm">{dest.climate}</div>
              </div>
              <div className="bg-green-50 rounded-2xl p-5">
                <div className="text-xs font-bold text-green-500 uppercase tracking-widest mb-1">Currency</div>
                <div className="text-gray-800 text-sm">{dest.currency}</div>
              </div>
              <div className="bg-purple-50 rounded-2xl p-5">
                <div className="text-xs font-bold text-purple-500 uppercase tracking-widest mb-1">Language</div>
                <div className="text-gray-800 text-sm">{dest.language}</div>
              </div>
              <div className="bg-[#351823] rounded-2xl p-5 sm:col-span-2">
                <div className="text-xs font-bold text-white/70 uppercase tracking-widest mb-1">Visa Info</div>
                <div className="text-white text-sm">{dest.visa}</div>
              </div>
            </div>
          </div>

          {/* Similar destinations */}
          {others.length > 0 && (
            <div>
              <h2 className="text-xl font-black text-gray-900 mb-5">More in {dest.region}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {others.map((d) => (
                  <div
                    key={d.id}
                    onClick={() => navigate(`/destinations/${d.id}`)}
                    className="rounded-2xl overflow-hidden cursor-pointer group shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="relative h-36 overflow-hidden">
                      <img src={d.images[0]} alt={d.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-3">
                        <div className="text-white font-black text-sm">{d.name}</div>
                        <div className="text-white/70 text-xs">{d.country}</div>
                      </div>
                    </div>
                    <div className="bg-white p-3 flex items-center justify-between">
                      <div className="text-gray-900 font-black text-sm">from &#8377;{d.price.toLocaleString('en-IN')}</div>
                      <div className="text-amber-500 text-xs font-bold">&#9733; {d.rating}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT STICKY COLUMN */}
        <div className="lg:col-span-1">
          <div className="sticky top-32 space-y-4">

            {/* Price card */}
            <div className="bg-[#351823] rounded-2xl p-6 text-white">
              <div className="text-white/60 text-xs uppercase tracking-widest mb-1">Packages starting from</div>
              <div className="text-3xl font-black text-white mb-1">&#8377;{dest.price.toLocaleString('en-IN')}</div>
              <div className="text-white/60 text-xs mb-4">per person, taxes included</div>
              <div className="flex items-center gap-2 text-green-300 text-xs font-semibold mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-green-300" />
                Free cancellation on most packages
              </div>
              <button
                onClick={() => navigate('/search')}
                className="w-full py-3.5 rounded-xl bg-white hover:bg-gray-100 text-[#351823] font-bold text-sm transition-colors"
              >
                View All {dest.packages} Packages →
              </button>
            </div>

            {/* WhatsApp enquiry */}
            <div className="bg-white border border-gray-200 rounded-2xl p-5">
              <div className="text-gray-900 font-bold text-sm mb-1">Need help planning?</div>
              <p className="text-gray-400 text-xs mb-4 leading-relaxed">Our {dest.name} specialists are available 24/7 to craft your perfect itinerary.</p>
              <a
                href={waUrl({ type: 'destination', name: dest.name })}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-bold text-sm transition-colors"
              >
                <span className="text-base">&#128172;</span> Chat on WhatsApp
              </a>
            </div>

            {/* Trust badges */}
            <div className="bg-gray-50 rounded-2xl p-5 grid grid-cols-2 gap-3">
              {[
                { icon: '&#128274;', label: 'Safe Booking', sub: '100% secure' },
                { icon: '&#127881;', label: 'Best Price', sub: 'Price match' },
                { icon: '&#128222;', label: '24/7 Support', sub: 'Always here' },
                { icon: '&#9989;', label: 'Verified', sub: 'Trusted agency' },
              ].map((b) => (
                <div key={b.label} className="flex flex-col items-center text-center p-2">
                  <span className="text-xl mb-1" dangerouslySetInnerHTML={{ __html: b.icon }} />
                  <div className="text-gray-800 text-xs font-bold">{b.label}</div>
                  <div className="text-gray-400 text-[10px]">{b.sub}</div>
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-white border-t border-gray-100 mt-16 py-16 px-6">
        <div className="max-w-xl mx-auto text-center">
          <h2 className="text-3xl font-black text-gray-900 mb-3">Ready to visit {dest.name}?</h2>
          <p className="text-gray-400 text-sm mb-8 leading-relaxed">
            Browse our curated {dest.name} packages or talk to a specialist to build your dream trip.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => navigate('/search')}
              className="px-8 py-3.5 rounded-full text-sm font-bold text-white bg-[#351823] hover:bg-[#2a1219] transition-all hover:-translate-y-0.5 w-full sm:w-auto"
            >
              Browse Packages →
            </button>
            <a
              href={waUrl({ type: 'destination', name: dest.name })}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-3.5 rounded-full text-sm font-bold text-gray-700 border border-gray-300 hover:border-gray-500 transition-colors w-full sm:w-auto text-center"
            >
              Talk to an Expert
            </a>
          </div>
        </div>
      </section>

    </div>
  )
}
