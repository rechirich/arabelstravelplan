/**
 * Arabel's Traveling Plan - Game Configuration
 * Easy to configure and expand destinations, costs, characters, and stickers.
 */

export const CONFIG = {
  appName: "Arabel's Traveling Plan",
  initialCoins: 10,
  
  // Destinations on the journey
  destinations: [
    {
      id: 'cisauk',
      name: 'Cisauk, Tangerang',
      shortName: 'Cisauk',
      title: 'Rumah Arabel',
      description: 'Rumah dan halaman tercinta tempat Arabel tinggal bersama keluarga dan kucing-kucing manis.',
      cost: 0,
      unlockedByDefault: true,
      familyMet: ['Mama', 'Papa', 'Bu Gun', 'Si Telon', 'Si Gemoy', 'Si Telin', 'Si Black'],
      familyPreviewImages: [
        'public/assets/characters/cisauk/mama.png',
        'public/assets/characters/cisauk/papa.png',
        'public/assets/characters/cisauk/bu-gun.png'
      ],
      bg: 'public/assets/backgrounds/rumah-cisauk.png',
      coords: { x: 26, y: 56 }, // map/globe placement %
      vehicle: 'car',
      themeColor: '#10B981'
    },
    {
      id: 'serang',
      name: 'Serang, Banten',
      shortName: 'Serang',
      title: 'Rumah Sepupu',
      description: 'Mengunjungi Mas Gavin, Mbak Adish, dan Mas Kinand untuk bermain bersama!',
      cost: 10,
      unlockedByDefault: false,
      familyMet: ['Mas Gavin', 'Mbak Adish', 'Mas Kinand'],
      familyPreviewImages: [
        'public/assets/characters/serang/mas-gavin.png',
        'public/assets/characters/serang/mbak-adish.png',
        'public/assets/characters/serang/mas-kinand.png'
      ],
      bg: 'public/assets/backgrounds/serang.png',
      coords: { x: 14, y: 48 },
      vehicle: 'car',
      themeColor: '#F59E0B',
      activity: {
        id: 'penalty',
        title: 'Tendangan Penalti Sepak Bola',
        instruction: 'Tendang bola ke gawang dan cetak gol melawan Mas Gavin, Mbak Adish, atau Mas Kinand!',
        souvenirId: 'souvenir_serang',
        souvenirName: 'Medali Sepak Bola Serang',
        souvenirIcon: 'public/assets/items/bola.png',
        rewardCoins: 15
      }
    },
    {
      id: 'magelang',
      name: 'Magelang, Jawa Tengah',
      shortName: 'Magelang',
      title: 'Rumah Kungbah & Titit',
      description: 'Mengunjungi Titit (Eyang Putri) dan Kungbah (Eyang Kakung) di kebun yang asri!',
      cost: 20,
      unlockedByDefault: false,
      familyMet: ['Kungbah (Eyang Kakung)', 'Titit (Eyang Putri)'],
      familyPreviewImages: [
        'public/assets/characters/magelang/kungbah.png',
        'public/assets/characters/magelang/titit.png'
      ],
      bg: 'public/assets/backgrounds/magelang.png',
      coords: { x: 50, y: 58 },
      vehicle: 'car',
      themeColor: '#3B82F6',
      activity: {
        id: 'fruits',
        title: 'Menghitung Buah di Kebun',
        instruction: 'Hitung buah di pohon apel, jeruk, dan mangga bersama Kungbah & Titit!',
        souvenirId: 'souvenir_magelang',
        souvenirName: 'Keranjang Buah Magelang',
        souvenirIcon: 'public/assets/items/tree-apple.png',
        rewardCoins: 15
      }
    },
    {
      id: 'jogja',
      name: 'D.I. Yogyakarta',
      shortName: 'Jogja',
      title: 'Rumah Oma & Opa (Babak Bonus)',
      description: 'Babak bonus! Sapa Oma dan Opa di Yogyakarta untuk mendapatkan koin berkah!',
      cost: 30,
      unlockedByDefault: false,
      familyMet: ['Oma', 'Opa', 'Om Donis'],
      familyPreviewImages: [
        'public/assets/characters/jogja/oma.png',
        'public/assets/characters/jogja/opa.png'
      ],
      bg: 'public/assets/backgrounds/jogja.png',
      coords: { x: 60, y: 64 },
      vehicle: 'car',
      themeColor: '#EC4899',
      activity: {
        id: 'bonus_greet',
        title: 'Menyapa Oma & Opa (Bonus Koin)',
        instruction: 'Ketuk Oma dan Opa untuk menyapa dan kumpulkan hingga 20 koin!',
        souvenirId: 'souvenir_jogja',
        souvenirName: 'Koin Berkah Oma & Opa',
        souvenirIcon: 'public/assets/items/coin-motion.png',
        rewardCoins: 20
      }
    },
    {
      id: 'bali',
      name: 'Pulau Bali',
      shortName: 'Bali',
      title: 'Liburan Pantai Keluarga',
      description: 'Liburan santai di pantai tropis, bermain air laut dan mencari kerang pelangi.',
      cost: 40,
      unlockedByDefault: false,
      familyMet: ['Keluarga Arabel', 'Semua Sepupu & Eyang'],
      familyPreviewImages: [
        'public/assets/characters/arabel/arabel.png',
        'public/assets/characters/cisauk/mama.png',
        'public/assets/characters/cisauk/papa.png'
      ],
      bg: 'public/assets/backgrounds/bali-bg.svg',
      coords: { x: 86, y: 66 },
      vehicle: 'airplane',
      themeColor: '#06B6D4',
      activity: {
        id: 'shells',
        title: 'Mencari Kerang Pantai',
        instruction: 'Ketuk kerang-kerang bercahaya di pasir pantai Bali!',
        souvenirId: 'souvenir_bali',
        souvenirName: 'Kerang Ajaib Pelangi',
        souvenirIcon: 'public/assets/ui/map-pin.svg',
        rewardCoins: 20
      }
    },
    {
      id: 'bunaken',
      name: 'Bunaken, Sulawesi Utara',
      shortName: 'Bunaken',
      title: 'Snorkeling Bersama Hewan Laut',
      description: 'Snorkeling selama 60 detik, menyapa penyu dan ikan warna-warni, lalu memberi mereka makan.',
      cost: 0,
      unlockedByDefault: true,
      familyMet: ['Penyu laut', 'Ikan badut', 'Bintang laut'],
      familyPreviewImages: [
        'public/assets/bunaken/creatures/creature-02.png',
        'public/assets/bunaken/creatures/creature-03.png',
        'public/assets/bunaken/creatures/creature-07.png'
      ],
      bg: 'public/assets/backgrounds/bunaken-bg.svg',
      coords: { x: 67, y: 42 },
      vehicle: 'airplane',
      themeColor: '#06B6D4',
      activity: {
        id: 'snorkeling',
        title: 'Snorkeling 60 Detik',
        instruction: 'Ketuk hewan laut yang berenang untuk memberi mereka makan. Setiap hewan memberi 1 koin.',
        durationSeconds: 60,
        rewardCoinsPerCreature: 1
      }
    },
    {
      id: 'tokyo',
      name: 'Tokyo, Jepang',
      shortName: 'Tokyo',
      title: 'Restoran Tradisional Jepang',
      description: 'Pilih restoran sushi atau ramen, lalu racik makanan favorit Arabel dari bahan-bahan pilihan.',
      cost: 0,
      unlockedByDefault: true,
      familyMet: ['Restoran Sushi Tradisional', 'Restoran Ramen Tradisional'],
      familyPreviewImages: [
        'public/assets/tokyo/shops/sushi-shop.png',
        'public/assets/tokyo/shops/ramen-shop.png'
      ],
      bg: 'public/assets/backgrounds/tokyo-bg.svg',
      coords: { x: 87, y: 20 },
      vehicle: 'airplane',
      themeColor: '#F97316',
      activity: {
        id: 'tokyo-dining',
        title: 'Pilih Sushi atau Ramen',
        instruction: 'Pilih restoran dan ketuk bahan-bahan yang ingin Arabel nikmati.',
        restaurants: ['sushi', 'ramen']
      }
    },
    {
      id: 'sahara',
      name: 'Gurun Sahara, Afrika',
      shortName: 'Sahara',
      title: 'Safari Hitung Hewan Afrika',
      description: 'Hitung kawanan satwa Afrika yang terlihat di padang savana. Jawab 10 soal dan kumpulkan koin!',
      cost: 0,
      unlockedByDefault: true,
      familyMet: ['Singa', 'Gajah', 'Jerapah', 'Zebra'],
      familyPreviewImages: [
        'public/assets/sahara/animals/animal-01.png',
        'public/assets/sahara/animals/animal-02.png',
        'public/assets/sahara/animals/animal-03.png'
      ],
      bg: 'public/assets/sahara/savannah.jpg',
      coords: { x: 55, y: 34 },
      vehicle: 'airplane',
      themeColor: '#D97706',
      activity: {
        id: 'sahara-counting',
        title: 'Menghitung Hewan Afrika',
        instruction: 'Hitung 1 sampai 5 hewan yang muncul. Ada 10 soal; setiap jawaban benar mendapat 1 koin.',
        rounds: 10,
        rewardCoinsPerCorrectAnswer: 1
      }
    },
    ...[
      ['australia', 'Savannah Australia', 'Australia', 131.0, -25.3],
      ['saudi-arabia', 'Makkah & Madinah, Arab Saudi', 'Arab Saudi', 39.8, 21.4],
      ['new-york', 'New York, Amerika Serikat', 'New York', -74.0, 40.7],
      ['brazil', 'Rio de Janeiro, Brazil', 'Brazil', -43.2, -22.9],
      ['portugal', 'Lisbon, Portugal', 'Portugal', -9.1, 38.7],
      ['argentina', 'Buenos Aires, Argentina', 'Argentina', -58.4, -34.6],
      ['england', 'London, Inggris', 'Inggris', -0.1, 51.5],
      ['italy', 'Rome, Italia', 'Italia', 12.5, 41.9],
      ['vancouver', 'Vancouver, Canada', 'Vancouver', -123.1, 49.3],
      ['egypt', 'Cairo, Mesir', 'Mesir', 31.2, 30.0],
      ['minnesota', 'Minnesota, Amerika Serikat', 'Minnesota', -93.3, 45.0],
      ['seattle', 'Seattle, Amerika Serikat', 'Seattle', -122.3, 47.6],
      ['china', 'Beijing, China', 'China', 116.4, 39.9],
      ['russia', 'Moscow, Rusia', 'Rusia', 37.6, 55.8],
      ['antarctica', 'Antarktika', 'Antarktika', 0.0, -82.0],
      ['sumatra', 'Pulau Sumatera, Indonesia', 'Sumatera', 98.7, 3.6],
      ['kalimantan', 'Pulau Kalimantan, Indonesia', 'Kalimantan', 113.9, -0.8],
      ['papua', 'Pulau Papua, Indonesia', 'Papua', 138.0, -4.3],
      ['komodo', 'Pulau Komodo, Indonesia', 'Komodo', 119.5, -8.6],
      ['germany', 'Berlin, Jerman', 'Jerman', 13.4, 52.5],
      ['india', 'India · Agra', 'India', 78.0, 27.2],
      ['greenland', 'Greenland', 'Greenland', -42.6, 72.0],
      ['ghana', 'Ghana · Accra', 'Ghana', -0.2, 5.6],
      ['south-africa', 'Afrika Selatan · Cape Town', 'Afrika Selatan', 18.4, -33.9],
      ['madagascar', 'Madagaskar', 'Madagaskar', 47.5, -18.9],
      ['kazakhstan', 'Kazakhstan · Astana', 'Kazakhstan', 71.4, 51.1],
      ['peru', 'Peru · Machu Picchu', 'Peru', -72.5, -13.2],
      ['mexico', 'Meksiko', 'Meksiko', -99.1, 19.4],
      ['hawaii', 'Hawaii', 'Hawaii', -157.8, 21.3]
    ].map(([id, name, shortName, lon, lat]) => ({
      id,
      name,
      shortName,
      title: name,
      description: 'Permainan di destinasi ini sedang disiapkan. Nanti Arabel akan mengajakmu menjelajah dan bermain di sini!',
      cost: 0,
      unlockedByDefault: true,
      familyMet: [],
      familyPreviewImages: [],
      bg: 'public/assets/backgrounds/tokyo-bg.svg',
      coords: { x: 50, y: 50 },
      geo: { lon, lat },
      vehicle: 'airplane',
      themeColor: '#38BDF8',
      underDevelopment: id !== 'kalimantan' && id !== 'sumatra' && id !== 'papua' && id !== 'komodo'
    }))
  ],

  // Stickers and Souvenirs that Arabel can collect
  stickers: [
    {
      id: 'sticker_cat_food',
      name: 'Stiker Kucing Kenyang',
      desc: 'Diberikan saat Arabel memberi makan kucing dengan penuh kasih.',
      icon: 'public/assets/items/cat-bowl.svg'
    },
    {
      id: 'sticker_yarn_play',
      name: 'Stiker Bola Ceria',
      desc: 'Diberikan saat Arabel mengajak kucing bermain bola benang.',
      icon: 'public/assets/items/yarn-ball.svg'
    },
    {
      id: 'sticker_watering',
      name: 'Stiker Bunga Tersenyum',
      desc: 'Diberikan saat Arabel menyiram tanaman di halaman Cisauk.',
      icon: 'public/assets/items/watering-can.svg'
    },
    {
      id: 'sticker_tidy_toys',
      name: 'Stiker Arabel Rajin',
      desc: 'Diberikan saat Arabel merapikan mainan bersama Mama.',
      icon: 'public/assets/items/toy-blocks.svg'
    },
    {
      id: 'sticker_friends_sharing',
      name: 'Stiker Sahabat Rukun',
      desc: 'Diberikan saat Arabel bermain berbagi dan bergiliran bersama Reno & Rafael.',
      icon: 'public/assets/characters/cisauk/reno.png'
    },
    {
      id: 'souvenir_serang',
      name: 'Menara Balok Serang',
      desc: 'Kenang-kenangan bermain bersama Mas Gavin, Mbak Adish, dan Mas Kinand di Serang.',
      icon: 'public/assets/items/toy-blocks.svg'
    },
    {
      id: 'souvenir_magelang',
      name: 'Keranjang Buah Magelang',
      desc: 'Kenang-kenangan berkebun bersama Titit dan Kungbah di Magelang.',
      icon: 'public/assets/items/cat-treat.svg'
    },
    {
      id: 'souvenir_jogja',
      name: 'Bakpia Manis Jogja',
      desc: 'Kenang-kenangan menikmati camilan lezat bersama Oma, Opa, dan Om Donis.',
      icon: 'public/assets/items/coin.svg'
    },
    {
      id: 'souvenir_bali',
      name: 'Kerang Ajaib Bali',
      desc: 'Kenang-kenangan liburan seru di pantai Bali bersama seluruh keluarga tercinta.',
      icon: 'public/assets/ui/map-pin.svg'
    },
    {
      id: 'souvenir_bunaken',
      name: 'Stiker Sahabat Laut Bunaken',
      desc: 'Kenang-kenangan bertemu hewan laut di Bunaken.',
      icon: 'public/assets/ui/avatars/marine-turtle.svg'
    },
    {
      id: 'souvenir_tokyo',
      name: 'Stiker Makan Enak di Tokyo',
      desc: 'Kenang-kenangan meracik sushi atau ramen favorit Arabel.',
      icon: 'public/assets/ui/avatars/ramen-shop.svg'
    }
  ],

  // Cats available in Cisauk
  cats: [
    {
      id: 'si-telon',
      name: 'Si Telon',
      subtitle: 'Kucing betina berbulu tiga warna',
      icon: 'public/assets/characters/cisauk/si-telon.png',
      sound: 'meow'
    },
    {
      id: 'si-gemoy',
      name: 'Si Gemoy',
      subtitle: 'Kucing jantan abu-abu yang gembul',
      icon: 'public/assets/characters/cisauk/si-gemoy.png',
      sound: 'purr'
    },
    {
      id: 'si-telin',
      name: 'Si Telin',
      subtitle: 'Saudara Si Telon yang manis',
      icon: 'public/assets/characters/cisauk/si-telin.png',
      sound: 'meow'
    },
    {
      id: 'si-black',
      name: 'Si Black',
      subtitle: 'Anak Si Telin dengan leher dan kaki putih',
      icon: 'public/assets/characters/cisauk/si-black.png',
      sound: 'meow'
    }
  ]
};
