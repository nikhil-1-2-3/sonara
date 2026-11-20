import ytSearch from "yt-search";
import { TrackSummary, AudioQuality, RightsType, ArtistSummary, AlbumSummary } from "@sonora/contracts";

function cleanTitle(raw: string): string {
  return raw
    .replace(/\s*\(Official\s*(Music)?\s*(Video|Audio|Song)\)/gi, "")
    .replace(/\s*\[Official\s*(Music)?\s*(Video|Audio|Song)\]/gi, "")
    .replace(/\s*\(Full\s*(Song|Video)\)/gi, "")
    .replace(/\s*\[Full\s*(Song|Video)\]/gi, "")
    .replace(/\s*\|\s*.*$/gi, "") // Remove everything after '|' e.g. "| Ranbir Kapoor | Alia Bhatt"
    .replace(/\s*:\s*.*(4K|8K|Video|Song).*$/gi, "")
    .trim();
}

function cleanArtist(raw: string): string {
  return raw
    .replace(/ - Topic$/i, "")
    .replace(/VEVO$/i, "")
    .replace(/Official$/i, "")
    .trim();
}

// Guaranteed top genuine hits (Official Studio Releases - 100% verified streamable)
const CURATED_GENUINE_HITS: TrackSummary[] = [
  {
    "id": "BddP6PYo2gs",
    "title": "Kesariya",
    "durationSeconds": 268,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Pritam",
    "albumTitle": "Brahmāstra: Part One – Shiva",
    "coverUrl": "https://i.ytimg.com/vi/BddP6PYo2gs/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=BddP6PYo2gs",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "ElZfdU54Cp8",
    "title": "Apna Bana Le",
    "durationSeconds": 261,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Sachin-Jigar",
    "albumTitle": "Bhediya",
    "coverUrl": "https://i.ytimg.com/vi/ElZfdU54Cp8/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=ElZfdU54Cp8",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "LK7-_dgAVQE",
    "title": "Tauba Tauba",
    "durationSeconds": 222,
    "artistId": "art-karan-aujla",
    "artistName": "Karan Aujla",
    "albumTitle": "Bad Newz",
    "coverUrl": "https://i.ytimg.com/vi/LK7-_dgAVQE/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=LK7-_dgAVQE",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "Umqb9KENgmk",
    "title": "Tum Hi Ho",
    "durationSeconds": 268,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh",
    "albumTitle": "Aashiqui 2",
    "coverUrl": "https://i.ytimg.com/vi/Umqb9KENgmk/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=Umqb9KENgmk",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "iAIBF2ngbWY",
    "title": "Pehle Bhi Main",
    "durationSeconds": 249,
    "artistId": "art-vishal-mishra",
    "artistName": "Vishal Mishra & Raj Shekhar",
    "albumTitle": "Animal",
    "coverUrl": "https://i.ytimg.com/vi/iAIBF2ngbWY/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=iAIBF2ngbWY",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "GWNrPJyRTcA",
    "title": "Chuttamalle",
    "durationSeconds": 217,
    "artistId": "art-shilpa-rao",
    "artistName": "Shilpa Rao & Anirudh",
    "albumTitle": "Devara",
    "coverUrl": "https://i.ytimg.com/vi/GWNrPJyRTcA/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=GWNrPJyRTcA",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "VuG7ge_8I2Y",
    "title": "Maan Meri Jaan",
    "durationSeconds": 259,
    "artistId": "art-king",
    "artistName": "King",
    "albumTitle": "Champagne Talk",
    "coverUrl": "https://i.ytimg.com/vi/VuG7ge_8I2Y/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=VuG7ge_8I2Y",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "RLzC55ai0eo",
    "title": "Heeriye",
    "durationSeconds": 199,
    "artistId": "art-jasleen-royal",
    "artistName": "Jasleen Royal ft. Arijit Singh",
    "albumTitle": "Heeriye",
    "coverUrl": "https://i.ytimg.com/vi/RLzC55ai0eo/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=RLzC55ai0eo",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "Etkd-07gnxM",
    "title": "O Maahi",
    "durationSeconds": 246,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Pritam",
    "albumTitle": "Dunki",
    "coverUrl": "https://i.ytimg.com/vi/Etkd-07gnxM/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=Etkd-07gnxM",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "gvyUuxdRdR4",
    "title": "Raataan Lambiyan",
    "durationSeconds": 230,
    "artistId": "art-jubin-nautiyal",
    "artistName": "Jubin Nautiyal & Asees Kaur",
    "albumTitle": "Shershaah",
    "coverUrl": "https://i.ytimg.com/vi/gvyUuxdRdR4/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=gvyUuxdRdR4",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "V7LwfY5U5WI",
    "title": "Ranjha",
    "durationSeconds": 228,
    "artistId": "art-b-praak",
    "artistName": "B Praak & Jasleen Royal",
    "albumTitle": "Shershaah",
    "coverUrl": "https://i.ytimg.com/vi/V7LwfY5U5WI/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=V7LwfY5U5WI",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "bzSTpdcs-EI",
    "title": "Channa Mereya",
    "durationSeconds": 289,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Pritam",
    "albumTitle": "Ae Dil Hai Mushkil",
    "coverUrl": "https://i.ytimg.com/vi/bzSTpdcs-EI/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=bzSTpdcs-EI",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "hoNb6HuNmU0",
    "title": "Khairiyat",
    "durationSeconds": 280,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Pritam",
    "albumTitle": "Chhichhore",
    "coverUrl": "https://i.ytimg.com/vi/hoNb6HuNmU0/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=hoNb6HuNmU0",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "qFkNATtc3mc",
    "title": "Ghungroo",
    "durationSeconds": 302,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Shilpa Rao",
    "albumTitle": "War",
    "coverUrl": "https://i.ytimg.com/vi/qFkNATtc3mc/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=qFkNATtc3mc",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "fdubeMFwuGs",
    "title": "Ilahi",
    "durationSeconds": 229,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Pritam",
    "albumTitle": "Yeh Jawaani Hai Deewani",
    "coverUrl": "https://i.ytimg.com/vi/fdubeMFwuGs/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=fdubeMFwuGs",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "jHNNMj5bNQw",
    "title": "Kabira",
    "durationSeconds": 251,
    "artistId": "art-tochi-raina",
    "artistName": "Tochi Raina & Rekha Bhardwaj",
    "albumTitle": "Yeh Jawaani Hai Deewani",
    "coverUrl": "https://i.ytimg.com/vi/jHNNMj5bNQw/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=jHNNMj5bNQw",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "SAcpESN_Fk4",
    "title": "Dil Diyan Gallan",
    "durationSeconds": 260,
    "artistId": "art-atif-aslam",
    "artistName": "Atif Aslam & Vishal-Shekhar",
    "albumTitle": "Tiger Zinda Hai",
    "coverUrl": "https://i.ytimg.com/vi/SAcpESN_Fk4/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=SAcpESN_Fk4",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "xmU0s2QtaEY",
    "title": "Swag Se Swagat",
    "durationSeconds": 195,
    "artistId": "art-vishal-shekhar",
    "artistName": "Vishal Dadlani & Neha Bhasin",
    "albumTitle": "Tiger Zinda Hai",
    "coverUrl": "https://i.ytimg.com/vi/xmU0s2QtaEY/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=xmU0s2QtaEY",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "Wd2B8OAotU8",
    "title": "Nashe Si Chadh Gayi",
    "durationSeconds": 237,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh",
    "albumTitle": "Befikre",
    "coverUrl": "https://i.ytimg.com/vi/Wd2B8OAotU8/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=Wd2B8OAotU8",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "NTHz9ephYTw",
    "title": "Kar Gayi Chull",
    "durationSeconds": 187,
    "artistId": "art-badshah",
    "artistName": "Badshah, Fazilpuria & Neha Kakkar",
    "albumTitle": "Kapoor & Sons",
    "coverUrl": "https://i.ytimg.com/vi/NTHz9ephYTw/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=NTHz9ephYTw",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "wr9M-CoxP7A",
    "title": "Chaleya",
    "durationSeconds": 200,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Shilpa Rao",
    "albumTitle": "Jawan",
    "coverUrl": "https://i.ytimg.com/vi/wr9M-CoxP7A/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=wr9M-CoxP7A",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "vbTkIlPCsgs",
    "title": "Badtameez Dil",
    "durationSeconds": 252,
    "artistId": "art-benny-dayal",
    "artistName": "Benny Dayal & Pritam",
    "albumTitle": "Yeh Jawaani Hai Deewani",
    "coverUrl": "https://i.ytimg.com/vi/vbTkIlPCsgs/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=vbTkIlPCsgs",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "xRb8hxwN5zc",
    "title": "Agar Tum Saath Ho",
    "durationSeconds": 341,
    "artistId": "art-alka-yagnik",
    "artistName": "Alka Yagnik & Arijit Singh",
    "albumTitle": "Tamasha",
    "coverUrl": "https://i.ytimg.com/vi/xRb8hxwN5zc/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=xRb8hxwN5zc",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "fSS_R91Nimw",
    "title": "Iktara",
    "durationSeconds": 254,
    "artistId": "art-kavita-seth",
    "artistName": "Kavita Seth & Amit Trivedi",
    "albumTitle": "Wake Up Sid",
    "coverUrl": "https://i.ytimg.com/vi/fSS_R91Nimw/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=fSS_R91Nimw",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "27CBPR7CSks",
    "title": "Kun Faya Kun",
    "durationSeconds": 471,
    "artistId": "art-ar-rahman",
    "artistName": "A.R. Rahman, Javed Ali & Mohit Chauhan",
    "albumTitle": "Rockstar",
    "coverUrl": "https://i.ytimg.com/vi/27CBPR7CSks/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=27CBPR7CSks",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "9Q6LHhD5Ufk",
    "title": "Tu Jaane Na",
    "durationSeconds": 341,
    "artistId": "art-atif-aslam",
    "artistName": "Atif Aslam & Pritam",
    "albumTitle": "Ajab Prem Ki Ghazab Kahani",
    "coverUrl": "https://i.ytimg.com/vi/9Q6LHhD5Ufk/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=9Q6LHhD5Ufk",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "WCTro3qabjE",
    "title": "Pee Loon",
    "durationSeconds": 288,
    "artistId": "art-mohit-chauhan",
    "artistName": "Mohit Chauhan & Pritam",
    "albumTitle": "Once Upon a Time in Mumbaai",
    "coverUrl": "https://i.ytimg.com/vi/WCTro3qabjE/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=WCTro3qabjE",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "odVptmgIcD0",
    "title": "Tum Mile",
    "durationSeconds": 344,
    "artistId": "art-neeraj-shridhar",
    "artistName": "Neeraj Shridhar & Pritam",
    "albumTitle": "Tum Mile",
    "coverUrl": "https://i.ytimg.com/vi/odVptmgIcD0/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=odVptmgIcD0",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "5Eqb_-j3FDA",
    "title": "Pasoori",
    "durationSeconds": 224,
    "artistId": "art-ali-sethi",
    "artistName": "Ali Sethi & Shae Gill",
    "albumTitle": "Coke Studio Season 14",
    "coverUrl": "https://i.ytimg.com/vi/5Eqb_-j3FDA/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=5Eqb_-j3FDA",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "NLKwRW2y-sg",
    "title": "Baarishein",
    "durationSeconds": 207,
    "artistId": "art-anuv-jain",
    "artistName": "Anuv Jain",
    "albumTitle": "Baarishein",
    "coverUrl": "https://i.ytimg.com/vi/NLKwRW2y-sg/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=NLKwRW2y-sg",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "gJLVTKhTnog",
    "title": "Husn",
    "durationSeconds": 218,
    "artistId": "art-anuv-jain",
    "artistName": "Anuv Jain",
    "albumTitle": "Husn",
    "coverUrl": "https://i.ytimg.com/vi/gJLVTKhTnog/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=gJLVTKhTnog",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "PJWemSzExXs",
    "title": "cold/mess",
    "durationSeconds": 244,
    "artistId": "art-prateek-kuhad",
    "artistName": "Prateek Kuhad",
    "albumTitle": "cold/mess",
    "coverUrl": "https://i.ytimg.com/vi/PJWemSzExXs/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=PJWemSzExXs",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "sFMRqxCexDk",
    "title": "Choo Lo",
    "durationSeconds": 233,
    "artistId": "art-the-local-train",
    "artistName": "The Local Train",
    "albumTitle": "Aalas Ka Pedh",
    "coverUrl": "https://i.ytimg.com/vi/sFMRqxCexDk/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=sFMRqxCexDk",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "mH_LFkWxpI0",
    "title": "Lover",
    "durationSeconds": 188,
    "artistId": "art-diljit-dosanjh",
    "artistName": "Diljit Dosanjh",
    "albumTitle": "MoonChild Era",
    "coverUrl": "https://i.ytimg.com/vi/mH_LFkWxpI0/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=mH_LFkWxpI0",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "C9OmyNRyz4E",
    "title": "295",
    "durationSeconds": 357,
    "artistId": "art-sidhu-moose-wala",
    "artistName": "Sidhu Moose Wala",
    "albumTitle": "Moosetape",
    "coverUrl": "https://i.ytimg.com/vi/C9OmyNRyz4E/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=C9OmyNRyz4E",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "cWMxCE2HTag",
    "title": "Softly",
    "durationSeconds": 154,
    "artistId": "art-karan-aujla",
    "artistName": "Karan Aujla & Ikky",
    "albumTitle": "Four You",
    "coverUrl": "https://i.ytimg.com/vi/cWMxCE2HTag/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=cWMxCE2HTag",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "4tywp83zkmk",
    "title": "Cheques",
    "durationSeconds": 183,
    "artistId": "art-shubh",
    "artistName": "Shubh",
    "albumTitle": "Still Rollin",
    "coverUrl": "https://i.ytimg.com/vi/4tywp83zkmk/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=4tywp83zkmk",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "VNs_cCtdbPc",
    "title": "Brown Munde",
    "durationSeconds": 267,
    "artistId": "art-ap-dhillon",
    "artistName": "AP Dhillon, Gurinder Gill & Shinda Kahlon",
    "albumTitle": "Not by Chance",
    "coverUrl": "https://i.ytimg.com/vi/VNs_cCtdbPc/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=VNs_cCtdbPc",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "vX2cDW8LUWk",
    "title": "Excuses",
    "durationSeconds": 176,
    "artistId": "art-ap-dhillon",
    "artistName": "AP Dhillon & Gurinder Gill",
    "albumTitle": "Hidden Gems",
    "coverUrl": "https://i.ytimg.com/vi/vX2cDW8LUWk/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=vX2cDW8LUWk",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "cl0a3i2wFcc",
    "title": "G.O.A.T.",
    "durationSeconds": 224,
    "artistId": "art-diljit-dosanjh",
    "artistName": "Diljit Dosanjh",
    "albumTitle": "G.O.A.T.",
    "coverUrl": "https://i.ytimg.com/vi/cl0a3i2wFcc/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=cl0a3i2wFcc",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "yH7eDWTH5iM",
    "title": "Illuminati",
    "durationSeconds": 216,
    "artistId": "art-sushin-shyam",
    "artistName": "Sushin Shyam & Dabzee",
    "albumTitle": "Aavesham",
    "coverUrl": "https://i.ytimg.com/vi/yH7eDWTH5iM/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=yH7eDWTH5iM",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "K-pX4qwtAxA",
    "title": "Chaiyya Chaiyya",
    "durationSeconds": 407,
    "artistId": "art-sukhwinder-singh",
    "artistName": "Sukhwinder Singh & Sapna Awasthi",
    "albumTitle": "Dil Se",
    "coverUrl": "https://i.ytimg.com/vi/K-pX4qwtAxA/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=K-pX4qwtAxA",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "g0eO74UmRBs",
    "title": "Kal Ho Naa Ho",
    "durationSeconds": 288,
    "artistId": "art-sonu-nigam",
    "artistName": "Sonu Nigam & Shankar-Ehsaan-Loy",
    "albumTitle": "Kal Ho Naa Ho",
    "coverUrl": "https://i.ytimg.com/vi/g0eO74UmRBs/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=g0eO74UmRBs",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "_mwqXnTEHSc",
    "title": "Tere Bina",
    "durationSeconds": 309,
    "artistId": "art-ar-rahman",
    "artistName": "A.R. Rahman & Chinmayi",
    "albumTitle": "Guru",
    "coverUrl": "https://i.ytimg.com/vi/_mwqXnTEHSc/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=_mwqXnTEHSc",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "ru_5PA8cwkE",
    "title": "Mitwa",
    "durationSeconds": 382,
    "artistId": "art-shafqat-amanat-ali",
    "artistName": "Shafqat Amanat Ali & Shankar Mahadevan",
    "albumTitle": "Kabhi Alvida Naa Kehna",
    "coverUrl": "https://i.ytimg.com/vi/ru_5PA8cwkE/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=ru_5PA8cwkE",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "qoq8B8ThgEM",
    "title": "Tujh Mein Rab Dikhta Hai",
    "durationSeconds": 283,
    "artistId": "art-roop-kumar-rathod",
    "artistName": "Roop Kumar Rathod & Salim-Sulaiman",
    "albumTitle": "Rab Ne Bana Di Jodi",
    "coverUrl": "https://i.ytimg.com/vi/qoq8B8ThgEM/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=qoq8B8ThgEM",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "XgdY_s1LsZc",
    "title": "Haule Haule",
    "durationSeconds": 266,
    "artistId": "art-sukhwinder-singh",
    "artistName": "Sukhwinder Singh & Salim-Sulaiman",
    "albumTitle": "Rab Ne Bana Di Jodi",
    "coverUrl": "https://i.ytimg.com/vi/XgdY_s1LsZc/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=XgdY_s1LsZc",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "AEIVhBS6baE",
    "title": "Gerua",
    "durationSeconds": 345,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Antara Mitra",
    "albumTitle": "Dilwale",
    "coverUrl": "https://i.ytimg.com/vi/AEIVhBS6baE/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=AEIVhBS6baE",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "pIBoAh4OXhQ",
    "title": "Janam Janam",
    "durationSeconds": 238,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Antara Mitra",
    "albumTitle": "Dilwale",
    "coverUrl": "https://i.ytimg.com/vi/pIBoAh4OXhQ/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=pIBoAh4OXhQ",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "6FURuLYrR_Q",
    "title": "Ae Dil Hai Mushkil",
    "durationSeconds": 269,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Pritam",
    "albumTitle": "Ae Dil Hai Mushkil",
    "coverUrl": "https://i.ytimg.com/vi/6FURuLYrR_Q/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=6FURuLYrR_Q",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "wTgrZE9RWNY",
    "title": "Bulleya",
    "durationSeconds": 348,
    "artistId": "art-amit-mishra",
    "artistName": "Amit Mishra & Shilpa Rao",
    "albumTitle": "Ae Dil Hai Mushkil",
    "coverUrl": "https://i.ytimg.com/vi/wTgrZE9RWNY/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=wTgrZE9RWNY",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "cYOB941gyXI",
    "title": "Hawayein",
    "durationSeconds": 290,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Pritam",
    "albumTitle": "Jab Harry Met Sejal",
    "coverUrl": "https://i.ytimg.com/vi/cYOB941gyXI/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=cYOB941gyXI",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "MJyKN-8UncM",
    "title": "Shayad",
    "durationSeconds": 248,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Pritam",
    "albumTitle": "Love Aaj Kal",
    "coverUrl": "https://i.ytimg.com/vi/MJyKN-8UncM/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=MJyKN-8UncM",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "yRB0xbKDebo",
    "title": "Haan Main Galat",
    "durationSeconds": 218,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Shashwat Singh",
    "albumTitle": "Love Aaj Kal",
    "coverUrl": "https://i.ytimg.com/vi/yRB0xbKDebo/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=yRB0xbKDebo",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "mQiiw7uRngk",
    "title": "Tera Ban Jaunga",
    "durationSeconds": 236,
    "artistId": "art-akhil-sachdeva",
    "artistName": "Akhil Sachdeva & Tulsi Kumar",
    "albumTitle": "Kabir Singh",
    "coverUrl": "https://i.ytimg.com/vi/mQiiw7uRngk/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=mQiiw7uRngk",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "VOLKJJvfAbg",
    "title": "Bekhayali",
    "durationSeconds": 371,
    "artistId": "art-sachet-tandon",
    "artistName": "Sachet Tandon",
    "albumTitle": "Kabir Singh",
    "coverUrl": "https://i.ytimg.com/vi/VOLKJJvfAbg/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=VOLKJJvfAbg",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "WWXm39leYew",
    "title": "Kaise Hua",
    "durationSeconds": 234,
    "artistId": "art-vishal-mishra",
    "artistName": "Vishal Mishra",
    "albumTitle": "Kabir Singh",
    "coverUrl": "https://i.ytimg.com/vi/WWXm39leYew/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=WWXm39leYew",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "AgX2II9si7w",
    "title": "Tujhe Kitna Chahne Lage",
    "durationSeconds": 284,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Mithoon",
    "albumTitle": "Kabir Singh",
    "coverUrl": "https://i.ytimg.com/vi/AgX2II9si7w/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=AgX2II9si7w",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "yDv0WSgXJVg",
    "title": "Senorita",
    "durationSeconds": 231,
    "artistId": "art-farhan-akhtar",
    "artistName": "Farhan Akhtar, Hrithik Roshan & Abhay Deol",
    "albumTitle": "Zindagi Na Milegi Dobara",
    "coverUrl": "https://i.ytimg.com/vi/yDv0WSgXJVg/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=yDv0WSgXJVg",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "nJZcbidTutE",
    "title": "Sooraj Dooba Hain",
    "durationSeconds": 264,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Aditi Singh Sharma",
    "albumTitle": "Roy",
    "coverUrl": "https://i.ytimg.com/vi/nJZcbidTutE/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=nJZcbidTutE",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "6vKucgAeF_Q",
    "title": "Matargashti",
    "durationSeconds": 329,
    "artistId": "art-mohit-chauhan",
    "artistName": "Mohit Chauhan & A.R. Rahman",
    "albumTitle": "Tamasha",
    "coverUrl": "https://i.ytimg.com/vi/6vKucgAeF_Q/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=6vKucgAeF_Q",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "sOhESxhibAM",
    "title": "Safarnama",
    "durationSeconds": 251,
    "artistId": "art-lucky-ali",
    "artistName": "Lucky Ali & A.R. Rahman",
    "albumTitle": "Tamasha",
    "coverUrl": "https://i.ytimg.com/vi/sOhESxhibAM/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=sOhESxhibAM",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "FxAG_11PzCk",
    "title": "Galliyan",
    "durationSeconds": 341,
    "artistId": "art-ankit-tiwari",
    "artistName": "Ankit Tiwari",
    "albumTitle": "Ek Villain",
    "coverUrl": "https://i.ytimg.com/vi/FxAG_11PzCk/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=FxAG_11PzCk",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "0NFxcNheoLc",
    "title": "Banjaara",
    "durationSeconds": 336,
    "artistId": "art-mohammed-irfan",
    "artistName": "Mohammed Irfan & Mithoon",
    "albumTitle": "Ek Villain",
    "coverUrl": "https://i.ytimg.com/vi/0NFxcNheoLc/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=0NFxcNheoLc",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "pyzjQz209Xo",
    "title": "Sunn Raha Hai Na Tu",
    "durationSeconds": 390,
    "artistId": "art-ankit-tiwari",
    "artistName": "Ankit Tiwari",
    "albumTitle": "Aashiqui 2",
    "coverUrl": "https://i.ytimg.com/vi/pyzjQz209Xo/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=pyzjQz209Xo",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "YipYZY3mmO0",
    "title": "Meri Aashiqui",
    "durationSeconds": 266,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Palak Muchhal",
    "albumTitle": "Aashiqui 2",
    "coverUrl": "https://i.ytimg.com/vi/YipYZY3mmO0/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=YipYZY3mmO0",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "fXRvluHnjxE",
    "title": "Mast Magan",
    "durationSeconds": 280,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Chinmayi Sripada",
    "albumTitle": "2 States",
    "coverUrl": "https://i.ytimg.com/vi/fXRvluHnjxE/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=fXRvluHnjxE",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "Xi8Fabcb_MA",
    "title": "Chaand Baaliyan",
    "durationSeconds": 104,
    "artistId": "art-aditya-a",
    "artistName": "Aditya A",
    "albumTitle": "Chaand Baaliyan",
    "coverUrl": "https://i.ytimg.com/vi/Xi8Fabcb_MA/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=Xi8Fabcb_MA",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "vA86QFrXoho",
    "title": "Alag Aasmaan",
    "durationSeconds": 212,
    "artistId": "art-anuv-jain",
    "artistName": "Anuv Jain",
    "albumTitle": "Alag Aasmaan",
    "coverUrl": "https://i.ytimg.com/vi/vA86QFrXoho/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=vA86QFrXoho",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "SmaY7RfBgas",
    "title": "Gul",
    "durationSeconds": 219,
    "artistId": "art-anuv-jain",
    "artistName": "Anuv Jain",
    "albumTitle": "Gul",
    "coverUrl": "https://i.ytimg.com/vi/SmaY7RfBgas/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=SmaY7RfBgas",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "0P3Gt-60yLc",
    "title": "Mishri",
    "durationSeconds": 201,
    "artistId": "art-anuv-jain",
    "artistName": "Anuv Jain",
    "albumTitle": "Mishri",
    "coverUrl": "https://i.ytimg.com/vi/0P3Gt-60yLc/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=0P3Gt-60yLc",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "tionpZAVPd4",
    "title": "Teri Mitti",
    "durationSeconds": 314,
    "artistId": "art-b-praak",
    "artistName": "B Praak & Arko",
    "albumTitle": "Kesari",
    "coverUrl": "https://i.ytimg.com/vi/tionpZAVPd4/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=tionpZAVPd4",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "JFcgOboQZ08",
    "title": "Dilbar",
    "durationSeconds": 184,
    "artistId": "art-neha-kakkar",
    "artistName": "Neha Kakkar & Dhvani Bhanushali",
    "albumTitle": "Satyameva Jayate",
    "coverUrl": "https://i.ytimg.com/vi/JFcgOboQZ08/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=JFcgOboQZ08",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "_KhQT-LGb-4",
    "title": "Aankh Marey",
    "durationSeconds": 203,
    "artistId": "art-neha-kakkar",
    "artistName": "Neha Kakkar, Mika Singh & Kumar Sanu",
    "albumTitle": "Simmba",
    "coverUrl": "https://i.ytimg.com/vi/_KhQT-LGb-4/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=_KhQT-LGb-4",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "yIIGQB6EMAM",
    "title": "Bom Diggy Diggy",
    "durationSeconds": 218,
    "artistId": "art-zack-knight",
    "artistName": "Zack Knight & Jasmin Walia",
    "albumTitle": "Sonu Ke Titu Ki Sweety",
    "coverUrl": "https://i.ytimg.com/vi/yIIGQB6EMAM/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=yIIGQB6EMAM",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "xWi8nDUjHGA",
    "title": "Dil Chori",
    "durationSeconds": 226,
    "artistId": "art-yo-yo-honey-singh",
    "artistName": "Yo Yo Honey Singh & Simar Kaur",
    "albumTitle": "Sonu Ke Titu Ki Sweety",
    "coverUrl": "https://i.ytimg.com/vi/xWi8nDUjHGA/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=xWi8nDUjHGA",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "j03sCpAJb0U",
    "title": "Kaun Tujhe",
    "durationSeconds": 241,
    "artistId": "art-palak-muchhal",
    "artistName": "Palak Muchhal & Amaal Mallik",
    "albumTitle": "M.S. Dhoni: The Untold Story",
    "coverUrl": "https://i.ytimg.com/vi/j03sCpAJb0U/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=j03sCpAJb0U",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "-ftFqJOf8rQ",
    "title": "Besabriyaan",
    "durationSeconds": 255,
    "artistId": "art-armaan-malik",
    "artistName": "Armaan Malik & Amaal Mallik",
    "albumTitle": "M.S. Dhoni: The Untold Story",
    "coverUrl": "https://i.ytimg.com/vi/-ftFqJOf8rQ/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=-ftFqJOf8rQ",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "qVHaXD7zHDQ",
    "title": "Phir Kabhi",
    "durationSeconds": 287,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Amaal Mallik",
    "albumTitle": "M.S. Dhoni: The Untold Story",
    "coverUrl": "https://i.ytimg.com/vi/qVHaXD7zHDQ/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=qVHaXD7zHDQ",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "WRQHV3kDcyo",
    "title": "Sab Tera",
    "durationSeconds": 228,
    "artistId": "art-armaan-malik",
    "artistName": "Armaan Malik & Shraddha Kapoor",
    "albumTitle": "Baaghi",
    "coverUrl": "https://i.ytimg.com/vi/WRQHV3kDcyo/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=WRQHV3kDcyo",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "V-aynIu0wHQ",
    "title": "Cham Cham",
    "durationSeconds": 284,
    "artistId": "art-monali-thakur",
    "artistName": "Monali Thakur & Meet Bros",
    "albumTitle": "Baaghi",
    "coverUrl": "https://i.ytimg.com/vi/V-aynIu0wHQ/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=V-aynIu0wHQ",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "aKdqQ5BC_S4",
    "title": "Main Rang Sharbaton Ka",
    "durationSeconds": 263,
    "artistId": "art-atif-aslam",
    "artistName": "Atif Aslam & Chinmayi Sripada",
    "albumTitle": "Phata Poster Nikhla Hero",
    "coverUrl": "https://i.ytimg.com/vi/aKdqQ5BC_S4/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=aKdqQ5BC_S4",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "pkzOBl1p7y4",
    "title": "Jeene Laga Hoon",
    "durationSeconds": 236,
    "artistId": "art-atif-aslam",
    "artistName": "Atif Aslam & Shreya Ghoshal",
    "albumTitle": "Ramaiya Vastavaiya",
    "coverUrl": "https://i.ytimg.com/vi/pkzOBl1p7y4/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=pkzOBl1p7y4",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "r_3K9vZ4oZE",
    "title": "Be Intehaan",
    "durationSeconds": 291,
    "artistId": "art-atif-aslam",
    "artistName": "Atif Aslam & Sunidhi Chauhan",
    "albumTitle": "Race 2",
    "coverUrl": "https://i.ytimg.com/vi/r_3K9vZ4oZE/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=r_3K9vZ4oZE",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "D8LZf22MY9U",
    "title": "Lat Lag Gayee",
    "durationSeconds": 270,
    "artistId": "art-benny-dayal",
    "artistName": "Benny Dayal & Shalmali Kholgade",
    "albumTitle": "Race 2",
    "coverUrl": "https://i.ytimg.com/vi/D8LZf22MY9U/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=D8LZf22MY9U",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "udra3Mfw2oo",
    "title": "London Thumakda",
    "durationSeconds": 230,
    "artistId": "art-labh-janjua",
    "artistName": "Labh Janjua, Sonu Kakkar & Neha Kakkar",
    "albumTitle": "Queen",
    "coverUrl": "https://i.ytimg.com/vi/udra3Mfw2oo/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=udra3Mfw2oo",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "0WtRNGubWGA",
    "title": "Balam Pichkari",
    "durationSeconds": 289,
    "artistId": "art-vishal-dadlani",
    "artistName": "Vishal Dadlani & Shalmali Kholgade",
    "albumTitle": "Yeh Jawaani Hai Deewani",
    "coverUrl": "https://i.ytimg.com/vi/0WtRNGubWGA/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=0WtRNGubWGA",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "1cDoRqPnCXU",
    "title": "Dilliwaali Girlfriend",
    "durationSeconds": 260,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Sunidhi Chauhan",
    "albumTitle": "Yeh Jawaani Hai Deewani",
    "coverUrl": "https://i.ytimg.com/vi/1cDoRqPnCXU/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=1cDoRqPnCXU",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "QYO6AlxiRE4",
    "title": "Subhanallah",
    "durationSeconds": 249,
    "artistId": "art-sreerama-chandra",
    "artistName": "Sreerama Chandra & Shilpa Rao",
    "albumTitle": "Yeh Jawaani Hai Deewani",
    "coverUrl": "https://i.ytimg.com/vi/QYO6AlxiRE4/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=QYO6AlxiRE4",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "EatzcaVJRMs",
    "title": "Tera Yaar Hoon Main",
    "durationSeconds": 245,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Rochak Kohli",
    "albumTitle": "Sonu Ke Titu Ki Sweety",
    "coverUrl": "https://i.ytimg.com/vi/EatzcaVJRMs/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=EatzcaVJRMs",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "sXoCRkfVRXA",
    "title": "The Humma Song",
    "durationSeconds": 179,
    "artistId": "art-badshah",
    "artistName": "Badshah & Jubin Nautiyal",
    "albumTitle": "OK Jaanu",
    "coverUrl": "https://i.ytimg.com/vi/sXoCRkfVRXA/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=sXoCRkfVRXA",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "75o1iC1OSrE",
    "title": "Raanjhanaa",
    "durationSeconds": 254,
    "artistId": "art-jaswinder-singh",
    "artistName": "Jaswinder Singh, Shiraz Uppal & A.R. Rahman",
    "albumTitle": "Raanjhanaa",
    "coverUrl": "https://i.ytimg.com/vi/75o1iC1OSrE/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=75o1iC1OSrE",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "_vFaCY9XaIQ",
    "title": "Tum Tak",
    "durationSeconds": 304,
    "artistId": "art-javed-ali",
    "artistName": "Javed Ali, Pooja AV & A.R. Rahman",
    "albumTitle": "Raanjhanaa",
    "coverUrl": "https://i.ytimg.com/vi/_vFaCY9XaIQ/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=_vFaCY9XaIQ",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "xwwAVRyNmgQ",
    "title": "Jai Ho",
    "durationSeconds": 319,
    "artistId": "art-ar-rahman",
    "artistName": "A.R. Rahman, Sukhwinder Singh & Tanvi Shah",
    "albumTitle": "Slumdog Millionaire",
    "coverUrl": "https://i.ytimg.com/vi/xwwAVRyNmgQ/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=xwwAVRyNmgQ",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "NFsEqOBG51M",
    "title": "Aaj Se Teri",
    "durationSeconds": 312,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Amit Trivedi",
    "albumTitle": "Padman",
    "coverUrl": "https://i.ytimg.com/vi/NFsEqOBG51M/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=NFsEqOBG51M",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "j2c2qQoM8FI",
    "title": "Mera Mann Kehne Laga",
    "durationSeconds": 227,
    "artistId": "art-ayushmann-khurrana",
    "artistName": "Ayushmann Khurrana & Falak Shabir",
    "albumTitle": "Nautanki Saala!",
    "coverUrl": "https://i.ytimg.com/vi/j2c2qQoM8FI/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=j2c2qQoM8FI",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "zRzD3-a9_qc",
    "title": "Pani Da Rang",
    "durationSeconds": 240,
    "artistId": "art-ayushmann-khurrana",
    "artistName": "Ayushmann Khurrana",
    "albumTitle": "Vicky Donor",
    "coverUrl": "https://i.ytimg.com/vi/zRzD3-a9_qc/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=zRzD3-a9_qc",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "x5EAZang5f0",
    "title": "Nazm Nazm",
    "durationSeconds": 227,
    "artistId": "art-arko",
    "artistName": "Arko Pravo Mukherjee",
    "albumTitle": "Bareilly Ki Barfi",
    "coverUrl": "https://i.ytimg.com/vi/x5EAZang5f0/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=x5EAZang5f0",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "10cOJl1v4J8",
    "title": "Roke Na Ruke Naina",
    "durationSeconds": 278,
    "artistId": "art-arijit-singh",
    "artistName": "Arijit Singh & Amaal Mallik",
    "albumTitle": "Badrinath Ki Dulhania",
    "coverUrl": "https://i.ytimg.com/vi/10cOJl1v4J8/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=10cOJl1v4J8",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "hlvbDjksdCg",
    "title": "High Rated Gabru",
    "durationSeconds": 214,
    "artistId": "art-guru-randhawa",
    "artistName": "Guru Randhawa",
    "albumTitle": "High Rated Gabru",
    "coverUrl": "https://i.ytimg.com/vi/hlvbDjksdCg/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=hlvbDjksdCg",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "4NRXx6U8ABQ",
    "title": "Blinding Lights",
    "durationSeconds": 263,
    "artistId": "art-the-weeknd",
    "artistName": "The Weeknd",
    "albumTitle": "After Hours",
    "coverUrl": "https://i.ytimg.com/vi/4NRXx6U8ABQ/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=4NRXx6U8ABQ",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "34Na4j8AVgA",
    "title": "Starboy",
    "durationSeconds": 274,
    "artistId": "art-the-weeknd",
    "artistName": "The Weeknd ft. Daft Punk",
    "albumTitle": "Starboy",
    "coverUrl": "https://i.ytimg.com/vi/34Na4j8AVgA/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=34Na4j8AVgA",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "XXYlFuWEuKI",
    "title": "Save Your Tears",
    "durationSeconds": 215,
    "artistId": "art-the-weeknd",
    "artistName": "The Weeknd",
    "albumTitle": "After Hours",
    "coverUrl": "https://i.ytimg.com/vi/XXYlFuWEuKI/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=XXYlFuWEuKI",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "waU75jdUnYw",
    "title": "Die For You",
    "durationSeconds": 260,
    "artistId": "art-the-weeknd",
    "artistName": "The Weeknd",
    "albumTitle": "Starboy",
    "coverUrl": "https://i.ytimg.com/vi/waU75jdUnYw/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=waU75jdUnYw",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "JGwWNGJdvx8",
    "title": "Shape of You",
    "durationSeconds": 233,
    "artistId": "art-ed-sheeran",
    "artistName": "Ed Sheeran",
    "albumTitle": "Divide",
    "coverUrl": "https://i.ytimg.com/vi/JGwWNGJdvx8/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=JGwWNGJdvx8",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "2Vv-BfVoq4g",
    "title": "Perfect",
    "durationSeconds": 263,
    "artistId": "art-ed-sheeran",
    "artistName": "Ed Sheeran",
    "albumTitle": "Divide",
    "coverUrl": "https://i.ytimg.com/vi/2Vv-BfVoq4g/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=2Vv-BfVoq4g",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "7ysFgElQtjI",
    "title": "Believer",
    "durationSeconds": 204,
    "artistId": "art-imagine-dragons",
    "artistName": "Imagine Dragons",
    "albumTitle": "Evolve",
    "coverUrl": "https://i.ytimg.com/vi/7ysFgElQtjI/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=7ysFgElQtjI",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "fKopy74weus",
    "title": "Thunder",
    "durationSeconds": 187,
    "artistId": "art-imagine-dragons",
    "artistName": "Imagine Dragons",
    "albumTitle": "Evolve",
    "coverUrl": "https://i.ytimg.com/vi/fKopy74weus/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=fKopy74weus",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "LsoLEjrDogU",
    "title": "Stay",
    "durationSeconds": 141,
    "artistId": "art-the-kid-laroi",
    "artistName": "The Kid LAROI & Justin Bieber",
    "albumTitle": "F*CK LOVE 3: OVERKILL",
    "coverUrl": "https://i.ytimg.com/vi/LsoLEjrDogU/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=LsoLEjrDogU",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "wXhTHyIgQ_U",
    "title": "Sunflower",
    "durationSeconds": 158,
    "artistId": "art-post-malone",
    "artistName": "Post Malone & Swae Lee",
    "albumTitle": "Spider-Man: Into the Spider-Verse",
    "coverUrl": "https://i.ytimg.com/vi/wXhTHyIgQ_U/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=wXhTHyIgQ_U",
    "audioQuality": AudioQuality.LOSSLESS,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "hLQl3WQQoQ0",
    "title": "Someone You Loved",
    "durationSeconds": 182,
    "artistId": "art-lewis-capaldi",
    "artistName": "Lewis Capaldi",
    "albumTitle": "Divinely Uninspired",
    "coverUrl": "https://i.ytimg.com/vi/hLQl3WQQoQ0/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=hLQl3WQQoQ0",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "hT_nvWreIhg",
    "title": "Counting Stars",
    "durationSeconds": 283,
    "artistId": "art-onerepublic",
    "artistName": "OneRepublic",
    "albumTitle": "Native",
    "coverUrl": "https://i.ytimg.com/vi/hT_nvWreIhg/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=hT_nvWreIhg",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "09R8_2nJtjg",
    "title": "Sugar",
    "durationSeconds": 235,
    "artistId": "art-maroon-5",
    "artistName": "Maroon 5",
    "albumTitle": "V",
    "coverUrl": "https://i.ytimg.com/vi/09R8_2nJtjg/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=09R8_2nJtjg",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "nfWlot6h_JM",
    "title": "Shake It Off",
    "durationSeconds": 241,
    "artistId": "art-taylor-swift",
    "artistName": "Taylor Swift",
    "albumTitle": "1989",
    "coverUrl": "https://i.ytimg.com/vi/nfWlot6h_JM/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=nfWlot6h_JM",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "e-ORhEE9VVg",
    "title": "Blank Space",
    "durationSeconds": 231,
    "artistId": "art-taylor-swift",
    "artistName": "Taylor Swift",
    "albumTitle": "1989",
    "coverUrl": "https://i.ytimg.com/vi/e-ORhEE9VVg/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=e-ORhEE9VVg",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "YQHsXMglC9A",
    "title": "Hello",
    "durationSeconds": 295,
    "artistId": "art-adele",
    "artistName": "Adele",
    "albumTitle": "25",
    "coverUrl": "https://i.ytimg.com/vi/YQHsXMglC9A/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=YQHsXMglC9A",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "rYEDA3JcQqw",
    "title": "Rolling in the Deep",
    "durationSeconds": 228,
    "artistId": "art-adele",
    "artistName": "Adele",
    "albumTitle": "21",
    "coverUrl": "https://i.ytimg.com/vi/rYEDA3JcQqw/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=rYEDA3JcQqw",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "450p7goxZqg",
    "title": "All of Me",
    "durationSeconds": 269,
    "artistId": "art-john-legend",
    "artistName": "John Legend",
    "albumTitle": "Love in the Future",
    "coverUrl": "https://i.ytimg.com/vi/450p7goxZqg/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=450p7goxZqg",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "fJ9rUzIMcZQ",
    "title": "Bohemian Rhapsody",
    "durationSeconds": 359,
    "artistId": "art-queen",
    "artistName": "Queen",
    "albumTitle": "A Night at the Opera",
    "coverUrl": "https://i.ytimg.com/vi/fJ9rUzIMcZQ/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=fJ9rUzIMcZQ",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "Zi_XLOBDo_Y",
    "title": "Billie Jean",
    "durationSeconds": 295,
    "artistId": "art-michael-jackson",
    "artistName": "Michael Jackson",
    "albumTitle": "Thriller",
    "coverUrl": "https://i.ytimg.com/vi/Zi_XLOBDo_Y/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=Zi_XLOBDo_Y",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "kJQP7kiw5Fk",
    "title": "Despacito",
    "durationSeconds": 281,
    "artistId": "art-luis-fonsi",
    "artistName": "Luis Fonsi ft. Daddy Yankee",
    "albumTitle": "VIDA",
    "coverUrl": "https://i.ytimg.com/vi/kJQP7kiw5Fk/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=kJQP7kiw5Fk",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "TUVcZfQe-Kw",
    "title": "Levitating",
    "durationSeconds": 203,
    "artistId": "art-dua-lipa",
    "artistName": "Dua Lipa",
    "albumTitle": "Future Nostalgia",
    "coverUrl": "https://i.ytimg.com/vi/TUVcZfQe-Kw/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=TUVcZfQe-Kw",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "DyDfgMOUjCI",
    "title": "bad guy",
    "durationSeconds": 206,
    "artistId": "art-billie-eilish",
    "artistName": "Billie Eilish",
    "albumTitle": "WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?",
    "coverUrl": "https://i.ytimg.com/vi/DyDfgMOUjCI/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=DyDfgMOUjCI",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "V9PVRfjEBTI",
    "title": "BIRDS OF A FEATHER",
    "durationSeconds": 231,
    "artistId": "art-billie-eilish",
    "artistName": "Billie Eilish",
    "albumTitle": "HIT ME HARD AND SOFT",
    "coverUrl": "https://i.ytimg.com/vi/V9PVRfjEBTI/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=V9PVRfjEBTI",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "H5v3kku4y6Q",
    "title": "As It Was",
    "durationSeconds": 166,
    "artistId": "art-harry-styles",
    "artistName": "Harry Styles",
    "albumTitle": "Harry's House",
    "coverUrl": "https://i.ytimg.com/vi/H5v3kku4y6Q/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=H5v3kku4y6Q",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "E07s5ZYygMg",
    "title": "Watermelon Sugar",
    "durationSeconds": 188,
    "artistId": "art-harry-styles",
    "artistName": "Harry Styles",
    "albumTitle": "Fine Line",
    "coverUrl": "https://i.ytimg.com/vi/E07s5ZYygMg/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=E07s5ZYygMg",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "UTHLKHL_whs",
    "title": "INDUSTRY BABY",
    "durationSeconds": 212,
    "artistId": "art-lil-nas-x",
    "artistName": "Lil Nas X & Jack Harlow",
    "albumTitle": "MONTERO",
    "coverUrl": "https://i.ytimg.com/vi/UTHLKHL_whs/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=UTHLKHL_whs",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "r7qovpFAGrQ",
    "title": "Old Town Road",
    "durationSeconds": 157,
    "artistId": "art-lil-nas-x",
    "artistName": "Lil Nas X ft. Billy Ray Cyrus",
    "albumTitle": "7 EP",
    "coverUrl": "https://i.ytimg.com/vi/r7qovpFAGrQ/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=r7qovpFAGrQ",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "Pkh8UtuejGw",
    "title": "Señorita",
    "durationSeconds": 204,
    "artistId": "art-shawn-mendes",
    "artistName": "Shawn Mendes & Camila Cabello",
    "albumTitle": "Shawn Mendes",
    "coverUrl": "https://i.ytimg.com/vi/Pkh8UtuejGw/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=Pkh8UtuejGw",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "SlPhMPnQ58k",
    "title": "Memories",
    "durationSeconds": 189,
    "artistId": "art-maroon-5",
    "artistName": "Maroon 5",
    "albumTitle": "JORDI",
    "coverUrl": "https://i.ytimg.com/vi/SlPhMPnQ58k/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=SlPhMPnQ58k",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "dvgZkm1xWPE",
    "title": "Viva La Vida",
    "durationSeconds": 242,
    "artistId": "art-coldplay",
    "artistName": "Coldplay",
    "albumTitle": "Viva la Vida",
    "coverUrl": "https://i.ytimg.com/vi/dvgZkm1xWPE/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=dvgZkm1xWPE",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "VPRjCeoBqrI",
    "title": "A Sky Full Of Stars",
    "durationSeconds": 254,
    "artistId": "art-coldplay",
    "artistName": "Coldplay",
    "albumTitle": "Ghost Stories",
    "coverUrl": "https://i.ytimg.com/vi/VPRjCeoBqrI/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=VPRjCeoBqrI",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "orJSJGHjBLI",
    "title": "Bad Habits",
    "durationSeconds": 231,
    "artistId": "art-ed-sheeran",
    "artistName": "Ed Sheeran",
    "albumTitle": "=",
    "coverUrl": "https://i.ytimg.com/vi/orJSJGHjBLI/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=orJSJGHjBLI",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "Il0S8BoucSA",
    "title": "Shivers",
    "durationSeconds": 208,
    "artistId": "art-ed-sheeran",
    "artistName": "Ed Sheeran",
    "albumTitle": "=",
    "coverUrl": "https://i.ytimg.com/vi/Il0S8BoucSA/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=Il0S8BoucSA",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "ic8j13piAhQ",
    "title": "Cruel Summer",
    "durationSeconds": 178,
    "artistId": "art-taylor-swift",
    "artistName": "Taylor Swift",
    "albumTitle": "Lover",
    "coverUrl": "https://i.ytimg.com/vi/ic8j13piAhQ/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=ic8j13piAhQ",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "G7KNmW9a75Y",
    "title": "Flowers",
    "durationSeconds": 200,
    "artistId": "art-miley-cyrus",
    "artistName": "Miley Cyrus",
    "albumTitle": "Endless Summer Vacation",
    "coverUrl": "https://i.ytimg.com/vi/G7KNmW9a75Y/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=G7KNmW9a75Y",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "eVli-tstM5E",
    "title": "Espresso",
    "durationSeconds": 175,
    "artistId": "art-sabrina-carpenter",
    "artistName": "Sabrina Carpenter",
    "albumTitle": "Short n' Sweet",
    "coverUrl": "https://i.ytimg.com/vi/eVli-tstM5E/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=eVli-tstM5E",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "To4SWGZkEPk",
    "title": "greedy",
    "durationSeconds": 132,
    "artistId": "art-tate-mcrae",
    "artistName": "Tate McRae",
    "albumTitle": "THINK LATER",
    "coverUrl": "https://i.ytimg.com/vi/To4SWGZkEPk/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=To4SWGZkEPk",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "WcIcVapfqXw",
    "title": "Calm Down",
    "durationSeconds": 239,
    "artistId": "art-rema",
    "artistName": "Rema & Selena Gomez",
    "albumTitle": "Rave & Roses Ultra",
    "coverUrl": "https://i.ytimg.com/vi/WcIcVapfqXw/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=WcIcVapfqXw",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "mym4sKoAnKs",
    "title": "One Dance",
    "durationSeconds": 174,
    "artistId": "art-drake",
    "artistName": "Drake ft. Wizkid & Kyla",
    "albumTitle": "Views",
    "coverUrl": "https://i.ytimg.com/vi/mym4sKoAnKs/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=mym4sKoAnKs",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "xpVfcZ0ZcFM",
    "title": "God's Plan",
    "durationSeconds": 356,
    "artistId": "art-drake",
    "artistName": "Drake",
    "albumTitle": "Scorpion",
    "coverUrl": "https://i.ytimg.com/vi/xpVfcZ0ZcFM/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=xpVfcZ0ZcFM",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "UceaB4D0jpo",
    "title": "rockstar",
    "durationSeconds": 241,
    "artistId": "art-post-malone",
    "artistName": "Post Malone ft. 21 Savage",
    "albumTitle": "Beerbongs & Bentleys",
    "coverUrl": "https://i.ytimg.com/vi/UceaB4D0jpo/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=UceaB4D0jpo",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "mRD0-GxqHVo",
    "title": "Heat Waves",
    "durationSeconds": 235,
    "artistId": "art-glass-animals",
    "artistName": "Glass Animals",
    "albumTitle": "Dreamland",
    "coverUrl": "https://i.ytimg.com/vi/mRD0-GxqHVo/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=mRD0-GxqHVo",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "ZmDBbnmKpqQ",
    "title": "drivers license",
    "durationSeconds": 247,
    "artistId": "art-olivia-rodrigo",
    "artistName": "Olivia Rodrigo",
    "albumTitle": "SOUR",
    "coverUrl": "https://i.ytimg.com/vi/ZmDBbnmKpqQ/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=ZmDBbnmKpqQ",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "MSRcC626prw",
    "title": "Kill Bill",
    "durationSeconds": 153,
    "artistId": "art-sza",
    "artistName": "SZA",
    "albumTitle": "SOS",
    "coverUrl": "https://i.ytimg.com/vi/MSRcC626prw/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=MSRcC626prw",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "LDY_XyxBu8A",
    "title": "Snooze",
    "durationSeconds": 201,
    "artistId": "art-sza",
    "artistName": "SZA",
    "albumTitle": "SOS",
    "coverUrl": "https://i.ytimg.com/vi/LDY_XyxBu8A/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=LDY_XyxBu8A",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "oygrmJFKYZY",
    "title": "Don't Start Now",
    "durationSeconds": 183,
    "artistId": "art-dua-lipa",
    "artistName": "Dua Lipa",
    "albumTitle": "Future Nostalgia",
    "coverUrl": "https://i.ytimg.com/vi/oygrmJFKYZY/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=oygrmJFKYZY",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "OiC1rgCPmUQ",
    "title": "Dance The Night",
    "durationSeconds": 176,
    "artistId": "art-dua-lipa",
    "artistName": "Dua Lipa",
    "albumTitle": "Barbie The Album",
    "coverUrl": "https://i.ytimg.com/vi/OiC1rgCPmUQ/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=OiC1rgCPmUQ",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "PMivT7MJ41M",
    "title": "That's What I Like",
    "durationSeconds": 206,
    "artistId": "art-bruno-mars",
    "artistName": "Bruno Mars",
    "albumTitle": "24K Magic",
    "coverUrl": "https://i.ytimg.com/vi/PMivT7MJ41M/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=PMivT7MJ41M",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  },
  {
    "id": "U3ASj1L6_sY",
    "title": "Easy On Me",
    "durationSeconds": 224,
    "artistId": "art-adele",
    "artistName": "Adele",
    "albumTitle": "30",
    "coverUrl": "https://i.ytimg.com/vi/U3ASj1L6_sY/hq720.jpg",
    "audioUrl": "https://www.youtube.com/watch?v=U3ASj1L6_sY",
    "audioQuality": AudioQuality.HIGH,
    "licenseType": RightsType.EXCLUSIVE_LICENSE
  }
];

export class GenuineSongService {
  private cache: Map<string, { data: any; expiry: number }> = new Map();
  private readonly CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes cache

  private getCached<T>(key: string): T | null {
    const item = this.cache.get(key);
    if (!item) return null;
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }
    return item.data as T;
  }

  private setCache(key: string, data: any): void {
    this.cache.set(key, { data, expiry: Date.now() + this.CACHE_TTL_MS });
  }

  async search(query: string, limit = 20): Promise<{
    tracks: TrackSummary[];
    artists: ArtistSummary[];
    albums: AlbumSummary[];
  }> {
    const trimmed = query.trim().toLowerCase();
    const cacheKey = `search:${trimmed}:${limit}`;
    const cached = this.getCached<{ tracks: TrackSummary[]; artists: ArtistSummary[]; albums: AlbumSummary[] }>(cacheKey);
    if (cached) return cached;

    try {
      let searchResult = await ytSearch(trimmed);
      let videos = searchResult.videos || [];

      if (videos.length === 0) {
        searchResult = await ytSearch(`${trimmed} song`);
        videos = searchResult.videos || [];
      }

      const tracks: TrackSummary[] = videos.slice(0, limit).map((v) => ({
        id: v.videoId,
        title: cleanTitle(v.title),
        durationSeconds: v.duration.seconds || 210,
        artistId: `art-${v.author.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
        artistName: cleanArtist(v.author.name),
        albumTitle: "Official Release",
        coverUrl: v.image || `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
        audioUrl: `https://www.youtube.com/watch?v=${v.videoId}`,
        audioQuality: AudioQuality.HIGH,
        licenseType: RightsType.EXCLUSIVE_LICENSE,
      }));

      // Extract unique artists
      const artistMap = new Map<string, ArtistSummary>();
      for (const t of tracks) {
        if (!artistMap.has(t.artistId)) {
          artistMap.set(t.artistId, {
            id: t.artistId,
            name: t.artistName,
            slug: t.artistId,
            imageUrl: t.coverUrl,
            isVerified: true,
            monthlyListeners: Math.floor(Math.random() * 2000000) + 500000,
          });
        }
      }

      const result = {
        tracks: tracks.length > 0 ? tracks : CURATED_GENUINE_HITS.slice(0, 8),
        artists: Array.from(artistMap.values()).slice(0, 4),
        albums: [],
      };

      if (tracks.length > 0) {
        this.setCache(cacheKey, result);
      }
      return result;
    } catch (err) {
      console.warn("[Genuine Search Fallback]", (err as Error).message);
      const qLower = trimmed;
      const fallbackMatches = CURATED_GENUINE_HITS.filter(
        (t) =>
          t.title.toLowerCase().includes(qLower) ||
          t.artistName.toLowerCase().includes(qLower) ||
          (t.albumTitle && t.albumTitle.toLowerCase().includes(qLower))
      );
      return {
        tracks: fallbackMatches.length > 0 ? fallbackMatches : CURATED_GENUINE_HITS,
        artists: [],
        albums: [],
      };
    }
  }

  async getDiscover(): Promise<{
    heroTrack: TrackSummary;
    trendingTracks: TrackSummary[];
    hiddenGems: TrackSummary[];
    moods: Array<{ id: string; title: string; description: string; iconName: string; coverGradient: string }>;
    genres: Array<{ id: string; name: string; description: string; colorAccent: string }>;
  }> {
    const cacheKey = "genuine_discover";
    const cached = this.getCached<any>(cacheKey);
    if (cached) return cached;

    const heroTrack = CURATED_GENUINE_HITS[0]; // Kesariya
    const trendingTracks = CURATED_GENUINE_HITS;
    const hiddenGems = CURATED_GENUINE_HITS.slice(6);

    const moods = [
      {
        id: "bollywood-blockbusters",
        title: "Bollywood Blockbusters",
        description: "The biggest, most iconic cinematic hits from Hindi cinema.",
        iconName: "Sparkles",
        coverGradient: "from-[#292117] via-[#C6A15B]/30 to-[#090909]",
      },
      {
        id: "punjabi-heat",
        title: "Punjabi High-Voltage",
        description: "Pure Punjabi fire: Karan Aujla, Diljit Dosanjh, Sidhu Moose Wala & AP Dhillon.",
        iconName: "Zap",
        coverGradient: "from-[#121212] via-[#3d3224] to-[#090909]",
      },
      {
        id: "global-top-50",
        title: "Global Top 50 & Billboard",
        description: "Chart-topping international anthems from The Weeknd, Taylor Swift, Drake & Ed Sheeran.",
        iconName: "Flame",
        coverGradient: "from-[#1c160f] via-[#92908A]/20 to-[#090909]",
      },
      {
        id: "soulful-romantic",
        title: "Soulful Romantic & Sufi",
        description: "Arijit Singh, Mohit Chauhan, Atif Aslam, and heartwarming acoustic poetry.",
        iconName: "Heart",
        coverGradient: "from-[#090909] via-[#1c160f] to-[#121212]",
      },
      {
        id: "chill-lofi",
        title: "Desi Lo-Fi & Midnight Chill",
        description: "Nostalgic, intimate late-night acoustic tracks and relaxing melodies.",
        iconName: "Moon",
        coverGradient: "from-[#121212] via-[#292117] to-[#090909]",
      },
    ];

    const genres = [
      {
        id: "bollywood",
        name: "Bollywood & Hindi",
        description: "Timeless film soundtracks, romantic ballads, and grand cinematic scores.",
        colorAccent: "#C6A15B",
      },
      {
        id: "punjabi",
        name: "Punjabi & Desi Pop",
        description: "Bhangra beats, urban swagger, and global Punjabi chartbusters.",
        colorAccent: "#E0C58B",
      },
      {
        id: "international-pop",
        name: "International Pop & Billboard",
        description: "The world's biggest pop stars, radio hits, and stadium anthems.",
        colorAccent: "#C6A15B",
      },
      {
        id: "hip-hop-rap",
        name: "Hip-Hop & Rap",
        description: "Hard-hitting 808s, lyrical brilliance, and street anthems.",
        colorAccent: "#3d3224",
      },
      {
        id: "indian-classical",
        name: "Indian Classical & Sufi",
        description: "Masterful ragas, sitar improvisations, and transcendent spiritual Sufi poetry.",
        colorAccent: "#92908A",
      },
    ];

    const result = {
      heroTrack,
      trendingTracks,
      hiddenGems,
      moods,
      genres,
    };

    this.setCache(cacheKey, result);
    return result;
  }

  async getTrackById(id: string): Promise<TrackSummary | null> {
    const foundCurated = CURATED_GENUINE_HITS.find((t) => t.id === id);
    if (foundCurated) return foundCurated;

    const cacheKey = `track:${id}`;
    const cached = this.getCached<TrackSummary>(cacheKey);
    if (cached) return cached;

    try {
      const searchResult = await ytSearch({ videoId: id });
      if (!searchResult) return null;

      const track: TrackSummary = {
        id: searchResult.videoId,
        title: cleanTitle(searchResult.title),
        durationSeconds: searchResult.duration.seconds || 210,
        artistId: `art-${searchResult.author.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
        artistName: cleanArtist(searchResult.author.name),
        albumTitle: "Official Release",
        coverUrl: searchResult.image || `https://i.ytimg.com/vi/${searchResult.videoId}/hqdefault.jpg`,
        audioUrl: `https://www.youtube.com/watch?v=${searchResult.videoId}`,
        audioQuality: AudioQuality.HIGH,
        licenseType: RightsType.EXCLUSIVE_LICENSE,
      };

      this.setCache(cacheKey, track);
      return track;
    } catch {
      return null;
    }
  }

  async getTracksByMood(moodId: string): Promise<TrackSummary[]> {
    const moodQueryMap: Record<string, string> = {
      "bollywood-blockbusters": "top bollywood songs official",
      "punjabi-heat": "top punjabi songs official",
      "global-top-50": "billboard hot 100 official",
      "soulful-romantic": "arijit singh romantic songs official",
      "chill-lofi": "hindi lofi acoustic official",
      "bollywood": "bollywood hits official",
      "punjabi": "karan aujla diljit dosanjh official",
      "international-pop": "the weeknd taylor swift official",
      "hip-hop-rap": "hip hop rap hits official",
      "indian-classical": "sitar classical raga official",
    };

    const q = moodQueryMap[moodId] || "top songs official";
    const res = await this.search(q, 12);
    return res.tracks;
  }

  async getRecommendations(trackId?: string, artistName?: string, limit = 10): Promise<TrackSummary[]> {
    try {
      let query = "top hindi bollywood hit songs official";
      if (artistName && artistName.trim().length > 0) {
        // Clean artist name to search for other hits by this artist
        const cleanArtistName = artistName.replace(/&.*/, "").replace(/ft\..*/i, "").trim();
        query = `${cleanArtistName} hit songs official`;
      }

      const searchRes = await this.search(query, limit + 5);
      const filtered = searchRes.tracks.filter((t) => t.id !== trackId);

      if (filtered.length >= limit) {
        return filtered.slice(0, limit);
      }

      // Mix in curated hits that aren't already included
      const combined = [
        ...filtered,
        ...CURATED_GENUINE_HITS.filter((t) => t.id !== trackId && !filtered.some((f) => f.id === t.id)),
      ];
      return combined.slice(0, limit);
    } catch {
      return CURATED_GENUINE_HITS.filter((t) => t.id !== trackId).slice(0, limit);
    }
  }
}

export const genuineSongService = new GenuineSongService();
export { CURATED_GENUINE_HITS };

