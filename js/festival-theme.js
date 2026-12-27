/* Automatic, date-driven school-wide festival themes. Dates use Asia/Kolkata. */
(()=>{'use strict';
const now=new Date(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())+'T12:00:00+05:30');
const key=d=>d.toISOString().slice(0,10);
const events=[
{date:'2026-12-26',end:'2026-12-27',name:'Veer Bal Diwas',message:'Remembering the courage and sacrifice of the Sahibzade.',emoji:'🧡',accent:'#b45309',soft:'#fff7ed',decor:['🪔','✨','🧡']},
{date:'2026-12-28',end:'2027-01-02',name:'New Year Celebration',message:'Wishing our Vedantam family a joyful and curious New Year!',emoji:'🎉',accent:'#7c3aed',soft:'#f5f0ff',decor:['🎊','✨','🎈']},
{date:'2027-01-12',name:'National Youth Day',message:'Celebrating courage, curiosity and the power of young minds.',emoji:'🌟',accent:'#ea580c',soft:'#fff7ed',decor:['🌟','📚','✨']},
{date:'2027-01-13',end:'2027-01-15',name:'Lohri & Makar Sankranti',message:'Warm wishes for a bright harvest season!',emoji:'🪁',accent:'#ea580c',soft:'#fff7ed',decor:['🪁','🔥','🌾']},
{date:'2027-01-23',name:'Parakram Diwas',message:'Remembering Netaji Subhas Chandra Bose and his spirit of courage.',emoji:'🇮🇳',accent:'#16865d',soft:'#effcf5',decor:['🇮🇳','⭐','🌼']},
{date:'2027-01-26',end:'2027-01-27',name:'Republic Day',message:'Celebrating the Constitution and the spirit of India.',emoji:'🇮🇳',accent:'#13865b',soft:'#effcf5',decor:['🇮🇳','🧡','💚']},
{date:'2027-02-11',name:'Basant Panchami',message:'Welcoming spring, learning and creativity.',emoji:'🌼',accent:'#d69e00',soft:'#fffbea',decor:['🌼','🦋','🌻']},
{date:'2027-02-28',name:'National Science Day',message:'Little questions lead to big discoveries!',emoji:'🔬',accent:'#2563eb',soft:'#eff6ff',decor:['🔬','🧪','💡']},
{date:'2027-03-06',name:'Maha Shivratri',message:'A day to reflect on devotion, kindness and inner strength.',emoji:'🕉️',accent:'#4f46e5',soft:'#f3f1ff',decor:['🪷','✨','🕉️']},
{date:'2027-03-08',name:'International Women’s Day',message:'Celebrating the women who inspire and nurture us.',emoji:'💜',accent:'#9333ea',soft:'#faf5ff',decor:['💜','🌷','✨']},
{date:'2027-03-10',name:'Eid al-Fitr',message:'Eid Mubarak! Wishing everyone peace, kindness and togetherness.',emoji:'🌙',accent:'#0f766e',soft:'#ecfdf5',decor:['🌙','⭐','✨']},
{date:'2027-03-14',name:'Pi Day',message:'A little celebration of numbers, patterns and discovery.',emoji:'➗',accent:'#2563eb',soft:'#eff6ff',decor:['➗','🔢','💡']},
{date:'2027-03-22',name:'Holi',message:'A joyful celebration of colours, friendship and togetherness!',emoji:'🎨',accent:'#db2777',soft:'#fff1f7',decor:['🎨','🌈','🎉']},
{date:'2027-03-22',name:'World Water Day',message:'Every drop matters. Let’s protect our water.',emoji:'💧',accent:'#0284c7',soft:'#effaff',decor:['💧','🌊','🐳']},
{date:'2027-04-14',name:'Ambedkar Jayanti',message:'Celebrating equality, learning and the values of Dr. B. R. Ambedkar.',emoji:'📘',accent:'#2563eb',soft:'#eff6ff',decor:['📘','⚖️','✨']},
{date:'2027-05-09',name:'Mother’s Day',message:'Celebrating every mother’s love, care and strength.',emoji:'💐',accent:'#db2777',soft:'#fff1f7',decor:['💐','💗','🌷']},
{date:'2027-06-20',name:'Father’s Day',message:'Celebrating the love, support and guidance of fathers.',emoji:'💙',accent:'#2563eb',soft:'#eff6ff',decor:['💙','⭐','🎁']},
{date:'2027-07-01',end:'2027-07-02',name:'Vedantam Play School Foundation Day',message:'Celebrating our journey of play, learning and growing together!',emoji:'🎂',accent:'#f97316',soft:'#fff7ed',decor:['🎂','🎈','🌈']},
{date:'2027-08-15',end:'2027-08-16',name:'Independence Day',message:'Proud to learn, grow and dream in a free India.',emoji:'🇮🇳',accent:'#13865b',soft:'#effcf5',decor:['🇮🇳','🧡','💚']},
{date:'2027-09-05',name:'Teachers’ Day',message:'A heartfelt thank you to our wonderful teachers.',emoji:'🍎',accent:'#7c3aed',soft:'#f5f0ff',decor:['🍎','📚','🌷']},
{date:'2027-10-02',name:'Gandhi Jayanti',message:'Remembering the values of truth, peace and kindness.',emoji:'🕊️',accent:'#13865b',soft:'#effcf5',decor:['🕊️','🌿','✨']},
{date:'2027-11-14',name:'Children’s Day',message:'Today is all about our little stars!',emoji:'🎈',accent:'#db2777',soft:'#fff1f7',decor:['🎈','🧸','🌈']},
{date:'2027-12-25',end:'2027-12-26',name:'Christmas',message:'Merry Christmas from the Vedantam family!',emoji:'🎄',accent:'#15803d',soft:'#f0fdf4',decor:['🎄','❄️','🎁']},
{date:'2028-01-01',end:'2028-01-02',name:'New Year Celebration',message:'A new year of learning, laughter and little achievements!',emoji:'🎉',accent:'#7c3aed',soft:'#f5f0ff',decor:['🎊','✨','🎈']},
{date:'2028-01-12',name:'National Youth Day',message:'Celebrating courage, curiosity and the power of young minds.',emoji:'🌟',accent:'#ea580c',soft:'#fff7ed',decor:['🌟','📚','✨']},
{date:'2028-01-13',end:'2028-01-15',name:'Lohri & Makar Sankranti',message:'Warm wishes for a bright harvest season!',emoji:'🪁',accent:'#ea580c',soft:'#fff7ed',decor:['🪁','🔥','🌾']},
{date:'2028-01-23',name:'Parakram Diwas',message:'Remembering Netaji Subhas Chandra Bose and his spirit of courage.',emoji:'🇮🇳',accent:'#16865d',soft:'#effcf5',decor:['🇮🇳','⭐','🌼']},
{date:'2028-01-26',end:'2028-01-27',name:'Republic Day',message:'Celebrating the Constitution and the spirit of India.',emoji:'🇮🇳',accent:'#13865b',soft:'#effcf5',decor:['🇮🇳','🧡','💚']},
{date:'2028-01-31',name:'Basant Panchami',message:'Welcoming spring, learning and creativity.',emoji:'🌼',accent:'#d69e00',soft:'#fffbea',decor:['🌼','🦋','🌻']},
{date:'2028-02-24',name:'Maha Shivratri',message:'A day to reflect on devotion, kindness and inner strength.',emoji:'🕉️',accent:'#4f46e5',soft:'#f3f1ff',decor:['🪷','✨','🕉️']},
{date:'2028-02-27',name:'Eid al-Fitr',message:'Eid Mubarak! Wishing everyone peace, kindness and togetherness.',emoji:'🌙',accent:'#0f766e',soft:'#ecfdf5',decor:['🌙','⭐','✨']},
{date:'2028-02-28',name:'National Science Day',message:'Little questions lead to big discoveries!',emoji:'🔬',accent:'#2563eb',soft:'#eff6ff',decor:['🔬','🧪','💡']},
{date:'2028-03-08',name:'International Women’s Day',message:'Celebrating the women who inspire and nurture us.',emoji:'💜',accent:'#9333ea',soft:'#faf5ff',decor:['💜','🌷','✨']},
{date:'2028-03-11',name:'Holi',message:'A joyful celebration of colours, friendship and togetherness!',emoji:'🎨',accent:'#db2777',soft:'#fff1f7',decor:['🎨','🌈','🎉']},
{date:'2028-03-14',name:'Pi Day',message:'A little celebration of numbers, patterns and discovery.',emoji:'➗',accent:'#2563eb',soft:'#eff6ff',decor:['➗','🔢','💡']},
{date:'2028-03-22',name:'World Water Day',message:'Every drop matters. Let’s protect our water.',emoji:'💧',accent:'#0284c7',soft:'#effaff',decor:['💧','🌊','🐳']}
 ];
events.push(
{date:'2027-01-04',name:"World Braille Day",message:"Celebrating World Braille Day with learning, kindness and togetherness.",emoji:"📖",accent:'#2563eb',soft:'#eff6ff',decor:["📖",'✨','🌼']},
{date:'2027-01-15',name:"Guru Gobind Singh Jayanti",message:"Celebrating Guru Gobind Singh Jayanti with learning, kindness and togetherness.",emoji:"🙏",accent:'#0f766e',soft:'#ecfdf5',decor:["🙏",'✨','🌼']},
{date:'2027-01-19',name:"Tailang Swami Jayanti",message:"Celebrating Tailang Swami Jayanti with learning, kindness and togetherness.",emoji:"🪷",accent:'#8b5a28',soft:'#fff5e8',decor:["🪷",'✨','🌼']},
{date:'2027-01-25',name:"National Voters' Day",message:"Celebrating National Voters' Day with learning, kindness and togetherness.",emoji:"🗳️",accent:'#2563eb',soft:'#eff6ff',decor:["🗳️",'✨','🌼']},
{date:'2027-01-30',name:"Martyrs' Day",message:"Celebrating Martyrs' Day with learning, kindness and togetherness.",emoji:"🕊️",accent:'#16865d',soft:'#effcf5',decor:["🕊️",'✨','🌼']},
{date:'2027-02-04',name:"World Cancer Day",message:"Celebrating World Cancer Day with learning, kindness and togetherness.",emoji:"🎗️",accent:'#2563eb',soft:'#eff6ff',decor:["🎗️",'✨','🌼']},
{date:'2027-02-13',name:"Ratha Saptami · Kumbha Sankranti",message:"Celebrating Ratha Saptami · Kumbha Sankranti with learning, kindness and togetherness.",emoji:"☀️",accent:'#b36a13',soft:'#fff6df',decor:["☀️",'✨','🌼']},
{date:'2027-02-14',name:"Valentine's Day · Bhishma Ashtami",message:"Celebrating Valentine's Day · Bhishma Ashtami with learning, kindness and togetherness.",emoji:"💗",accent:'#b63f69',soft:'#fff0f5',decor:["💗",'✨','🌼']},
{date:'2027-02-19',name:"Chhatrapati Shivaji Maharaj Jayanti",message:"Celebrating Chhatrapati Shivaji Maharaj Jayanti with learning, kindness and togetherness.",emoji:"🚩",accent:'#b15b25',soft:'#fff4e8',decor:["🚩",'✨','🌼']},
{date:'2027-02-20',name:"Guru Ravidas Jayanti · Magha Purnima",message:"Celebrating Guru Ravidas Jayanti · Magha Purnima with learning, kindness and togetherness.",emoji:"🙏",accent:'#8b5a28',soft:'#fff5e8',decor:["🙏",'✨','🌼']},
{date:'2027-02-21',name:"International Mother Language Day",message:"Celebrating International Mother Language Day with learning, kindness and togetherness.",emoji:"🗣️",accent:'#356b9e',soft:'#edf5ff',decor:["🗣️",'✨','🌼']},
{date:'2027-03-02',name:"Maharishi Dayanand Saraswati Jayanti",message:"Celebrating Maharishi Dayanand Saraswati Jayanti with learning, kindness and togetherness.",emoji:"🪷",accent:'#8b5a28',soft:'#fff5e8',decor:["🪷",'✨','🌼']},
{date:'2027-03-05',name:"Jamat-ul-Vida (tentative)",message:"Celebrating Jamat-ul-Vida (tentative) with learning, kindness and togetherness.",emoji:"🌙",accent:'#0f766e',soft:'#ecfdf5',decor:["🌙",'✨','🌼']},
{date:'2027-03-10',name:"Ramakrishna Jayanti",message:"Celebrating Ramakrishna Jayanti with learning, kindness and togetherness.",emoji:"🪷",accent:'#8b5a28',soft:'#fff5e8',decor:["🪷",'✨','🌼']},
{date:'2027-03-21',name:"Holika Dahan · Parsi New Year",message:"Celebrating Holika Dahan · Parsi New Year with learning, kindness and togetherness.",emoji:"🔥",accent:'#db2777',soft:'#fff1f7',decor:["🔥",'✨','🌼']},
{date:'2027-03-23',name:"Shaheed Diwas",message:"Celebrating Shaheed Diwas with learning, kindness and togetherness.",emoji:"🇮🇳",accent:'#16865d',soft:'#effcf5',decor:["🇮🇳",'✨','🌼']},
{date:'2027-03-25',name:"Shivaji Maharaj Jayanti (regional)",message:"Celebrating Shivaji Maharaj Jayanti (regional) with learning, kindness and togetherness.",emoji:"🚩",accent:'#b15b25',soft:'#fff4e8',decor:["🚩",'✨','🌼']},
{date:'2027-03-26',name:"Good Friday",message:"Celebrating Good Friday with learning, kindness and togetherness.",emoji:"✝️",accent:'#6c61a8',soft:'#f5f0ff',decor:["✝️",'✨','🌼']},
{date:'2027-03-28',name:"Easter Sunday",message:"Celebrating Easter Sunday with learning, kindness and togetherness.",emoji:"🐣",accent:'#6c61a8',soft:'#f5f0ff',decor:["🐣",'✨','🌼']},
{date:'2027-04-07',name:"Gudi Padwa · Ugadi · Chaitra Navratri",message:"Celebrating Gudi Padwa · Ugadi · Chaitra Navratri with learning, kindness and togetherness.",emoji:"🌸",accent:'#39844c',soft:'#f0faed',decor:["🌸",'✨','🌼']},
{date:'2027-04-15',name:"Ram Navami",message:"Celebrating Ram Navami with learning, kindness and togetherness.",emoji:"🏹",accent:'#8b5a28',soft:'#fff5e8',decor:["🏹",'✨','🌼']},
{date:'2027-04-19',name:"Mahavir Jayanti",message:"Celebrating Mahavir Jayanti with learning, kindness and togetherness.",emoji:"🙏",accent:'#8b5a28',soft:'#fff5e8',decor:["🙏",'✨','🌼']},
{date:'2027-04-20',name:"Hanuman Jayanti",message:"Celebrating Hanuman Jayanti with learning, kindness and togetherness.",emoji:"🙏",accent:'#b15b25',soft:'#fff4e8',decor:["🙏",'✨','🌼']},
{date:'2027-04-22',name:"Earth Day",message:"Celebrating Earth Day with learning, kindness and togetherness.",emoji:"🌍",accent:'#32764b',soft:'#eff8ed',decor:["🌍",'✨','🌼']},
{date:'2027-05-01',name:"Labour Day",message:"Celebrating Labour Day with learning, kindness and togetherness.",emoji:"⚒️",accent:'#356b9e',soft:'#edf5ff',decor:["⚒️",'✨','🌼']},
{date:'2027-05-09',name:"Akshaya Tritiya",message:"Celebrating Akshaya Tritiya with learning, kindness and togetherness.",emoji:"✨",accent:'#8b5a28',soft:'#fff5e8',decor:["✨",'✨','🌼']},
{date:'2027-05-17',name:"Eid al-Adha (tentative)",message:"Celebrating Eid al-Adha (tentative) with learning, kindness and togetherness.",emoji:"🌙",accent:'#0f766e',soft:'#ecfdf5',decor:["🌙",'✨','🌼']},
{date:'2027-05-20',name:"Buddha Purnima",message:"Celebrating Buddha Purnima with learning, kindness and togetherness.",emoji:"🪷",accent:'#8b5a28',soft:'#fff5e8',decor:["🪷",'✨','🌼']},
{date:'2027-06-05',name:"World Environment Day",message:"Celebrating World Environment Day with learning, kindness and togetherness.",emoji:"🌳",accent:'#32764b',soft:'#eff8ed',decor:["🌳",'✨','🌼']},
{date:'2027-06-06',name:"Islamic New Year (tentative)",message:"Celebrating Islamic New Year (tentative) with learning, kindness and togetherness.",emoji:"🌙",accent:'#0f766e',soft:'#ecfdf5',decor:["🌙",'✨','🌼']},
{date:'2027-06-07',name:"Maharana Pratap Jayanti",message:"Celebrating Maharana Pratap Jayanti with learning, kindness and togetherness.",emoji:"🐎",accent:'#b15b25',soft:'#fff4e8',decor:["🐎",'✨','🌼']},
{date:'2027-06-15',name:"Muharram (tentative)",message:"Celebrating Muharram (tentative) with learning, kindness and togetherness.",emoji:"🌙",accent:'#0f766e',soft:'#ecfdf5',decor:["🌙",'✨','🌼']},
{date:'2027-06-18',name:"Kabir Jayanti",message:"Celebrating Kabir Jayanti with learning, kindness and togetherness.",emoji:"🪷",accent:'#8b5a28',soft:'#fff5e8',decor:["🪷",'✨','🌼']},
{date:'2027-06-21',name:"International Yoga Day",message:"Celebrating International Yoga Day with learning, kindness and togetherness.",emoji:"🧘",accent:'#2c827f',soft:'#eaf8f6',decor:["🧘",'✨','🌼']},
{date:'2027-07-05',name:"Jagannath Rath Yatra",message:"Celebrating Jagannath Rath Yatra with learning, kindness and togetherness.",emoji:"🛕",accent:'#8b5a28',soft:'#fff5e8',decor:["🛕",'✨','🌼']},
{date:'2027-07-18',name:"Guru Purnima",message:"Celebrating Guru Purnima with learning, kindness and togetherness.",emoji:"🙏",accent:'#8b5a28',soft:'#fff5e8',decor:["🙏",'✨','🌼']},
{date:'2027-08-01',name:"Friendship Day",message:"Celebrating Friendship Day with learning, kindness and togetherness.",emoji:"🤝",accent:'#b63f69',soft:'#fff0f5',decor:["🤝",'✨','🌼']},
{date:'2027-08-08',name:"Tulsidas Jayanti",message:"Celebrating Tulsidas Jayanti with learning, kindness and togetherness.",emoji:"📿",accent:'#8b5a28',soft:'#fff5e8',decor:["📿",'✨','🌼']},
{date:'2027-08-17',name:"Raksha Bandhan",message:"Celebrating Raksha Bandhan with learning, kindness and togetherness.",emoji:"🧵",accent:'#b63f69',soft:'#fff0f5',decor:["🧵",'✨','🌼']},
{date:'2027-08-25',name:"Krishna Janmashtami",message:"Celebrating Krishna Janmashtami with learning, kindness and togetherness.",emoji:"🦚",accent:'#285a9c',soft:'#eef5ff',decor:["🦚",'✨','🌼']},
{date:'2027-09-04',name:"Ganesh Chaturthi",message:"Celebrating Ganesh Chaturthi with learning, kindness and togetherness.",emoji:"🐘",accent:'#c65c22',soft:'#fff2e8',decor:["🐘",'✨','🌼']},
{date:'2027-09-12',name:"Onam",message:"Celebrating Onam with learning, kindness and togetherness.",emoji:"🌼",accent:'#9a6a12',soft:'#fff7df',decor:["🌼",'✨','🌼']},
{date:'2027-09-14',name:"Hindi Diwas",message:"Celebrating Hindi Diwas with learning, kindness and togetherness.",emoji:"📚",accent:'#356b9e',soft:'#edf5ff',decor:["📚",'✨','🌼']},
{date:'2027-09-15',name:"Engineer's Day",message:"Celebrating Engineer's Day with learning, kindness and togetherness.",emoji:"⚙️",accent:'#4c5eaa',soft:'#eff1ff',decor:["⚙️",'✨','🌼']},
{date:'2027-09-30',name:"Maharaja Agrasen Jayanti",message:"Celebrating Maharaja Agrasen Jayanti with learning, kindness and togetherness.",emoji:"🙏",accent:'#b15b25',soft:'#fff4e8',decor:["🙏",'✨','🌼']},
{date:'2027-10-07',name:"Durga Ashtami",message:"Celebrating Durga Ashtami with learning, kindness and togetherness.",emoji:"🔱",accent:'#a52c45',soft:'#fff0f2',decor:["🔱",'✨','🌼']},
{date:'2027-10-08',name:"Maha Navami",message:"Celebrating Maha Navami with learning, kindness and togetherness.",emoji:"🔱",accent:'#a52c45',soft:'#fff0f2',decor:["🔱",'✨','🌼']},
{date:'2027-10-09',name:"Dussehra",message:"Celebrating Dussehra with learning, kindness and togetherness.",emoji:"🏹",accent:'#a52c45',soft:'#fff0f2',decor:["🏹",'✨','🌼']},
{date:'2027-10-15',name:"Valmiki Jayanti · Meerabai Jayanti",message:"Celebrating Valmiki Jayanti · Meerabai Jayanti with learning, kindness and togetherness.",emoji:"📿",accent:'#8b5a28',soft:'#fff5e8',decor:["📿",'✨','🌼']},
{date:'2027-10-18',name:"Karwa Chauth",message:"Celebrating Karwa Chauth with learning, kindness and togetherness.",emoji:"🌙",accent:'#b63f69',soft:'#fff0f5',decor:["🌙",'✨','🌼']},
{date:'2027-10-28',name:"Narak Chaturdashi",message:"Celebrating Narak Chaturdashi with learning, kindness and togetherness.",emoji:"🪔",accent:'#a64b13',soft:'#fff2d5',decor:["🪔",'✨','🌼']},
{date:'2027-10-29',name:"Diwali · Lakshmi Puja",message:"Celebrating Diwali · Lakshmi Puja with learning, kindness and togetherness.",emoji:"🪔",accent:'#a64b13',soft:'#fff2d5',decor:["🪔",'✨','🌼']},
{date:'2027-10-30',name:"Govardhan Puja",message:"Celebrating Govardhan Puja with learning, kindness and togetherness.",emoji:"🌼",accent:'#a64b13',soft:'#fff2d5',decor:["🌼",'✨','🌼']},
{date:'2027-10-31',name:"Bhai Dooj",message:"Celebrating Bhai Dooj with learning, kindness and togetherness.",emoji:"💛",accent:'#b63f69',soft:'#fff0f5',decor:["💛",'✨','🌼']},
{date:'2027-11-04',name:"Chhath Puja",message:"Celebrating Chhath Puja with learning, kindness and togetherness.",emoji:"☀️",accent:'#b36a13',soft:'#fff6df',decor:["☀️",'✨','🌼']},
{date:'2027-12-01',name:"World AIDS Day",message:"Celebrating World AIDS Day with learning, kindness and togetherness.",emoji:"🎗️",accent:'#356b9e',soft:'#edf5ff',decor:["🎗️",'✨','🌼']},
{date:'2027-12-12',name:"Hazrat Ali's Birthday (tentative)",message:"Celebrating Hazrat Ali's Birthday (tentative) with learning, kindness and togetherness.",emoji:"🌙",accent:'#0f766e',soft:'#ecfdf5',decor:["🌙",'✨','🌼']},
{date:'2028-01-04',name:"Guru Gobind Singh Jayanti",message:"Celebrating Guru Gobind Singh Jayanti with learning, kindness and togetherness.",emoji:"🙏",accent:'#8b5a28',soft:'#fff5e8',decor:["🙏",'✨','🌼']},
{date:'2028-01-08',name:"Tailang Swami Jayanti",message:"Celebrating Tailang Swami Jayanti with learning, kindness and togetherness.",emoji:"🪷",accent:'#8b5a28',soft:'#fff5e8',decor:["🪷",'✨','🌼']},
{date:'2028-01-15',name:"Makar Sankranti · Pongal",message:"Celebrating Makar Sankranti · Pongal with learning, kindness and togetherness.",emoji:"🪁",accent:'#9a6a12',soft:'#fff7df',decor:["🪁",'✨','🌼']},
{date:'2028-01-24',name:"National Girl Child Day",message:"Celebrating National Girl Child Day with learning, kindness and togetherness.",emoji:"👧",accent:'#b63f69',soft:'#fff0f5',decor:["👧",'✨','🌼']},
{date:'2028-01-25',name:"National Voters' Day",message:"Celebrating National Voters' Day with learning, kindness and togetherness.",emoji:"🗳️",accent:'#2563eb',soft:'#eff6ff',decor:["🗳️",'✨','🌼']},
{date:'2028-01-30',name:"Martyrs' Day",message:"Celebrating Martyrs' Day with learning, kindness and togetherness.",emoji:"🕊️",accent:'#16865d',soft:'#effcf5',decor:["🕊️",'✨','🌼']},
{date:'2028-02-04',name:"World Cancer Day",message:"Celebrating World Cancer Day with learning, kindness and togetherness.",emoji:"🎗️",accent:'#2563eb',soft:'#eff6ff',decor:["🎗️",'✨','🌼']},
{date:'2028-02-10',name:"Guru Ravidas Jayanti",message:"Celebrating Guru Ravidas Jayanti with learning, kindness and togetherness.",emoji:"🙏",accent:'#8b5a28',soft:'#fff5e8',decor:["🙏",'✨','🌼']},
{date:'2028-02-19',name:"Shivaji Maharaj Jayanti",message:"Celebrating Shivaji Maharaj Jayanti with learning, kindness and togetherness.",emoji:"🚩",accent:'#b15b25',soft:'#fff4e8',decor:["🚩",'✨','🌼']},
{date:'2028-02-21',name:"International Mother Language Day",message:"Celebrating International Mother Language Day with learning, kindness and togetherness.",emoji:"🗣️",accent:'#356b9e',soft:'#edf5ff',decor:["🗣️",'✨','🌼']},
{date:'2028-02-25',name:"Jamat-ul-Vida (tentative)",message:"Celebrating Jamat-ul-Vida (tentative) with learning, kindness and togetherness.",emoji:"🌙",accent:'#0f766e',soft:'#ecfdf5',decor:["🌙",'✨','🌼']},
{date:'2028-03-03',name:"World Wildlife Day",message:"Celebrating World Wildlife Day with learning, kindness and togetherness.",emoji:"🐾",accent:'#32764b',soft:'#eff8ed',decor:["🐾",'✨','🌼']},
{date:'2028-03-07',name:"Amalaki Ekadashi",message:"Celebrating Amalaki Ekadashi with learning, kindness and togetherness.",emoji:"🪷",accent:'#8b5a28',soft:'#fff5e8',decor:["🪷",'✨','🌼']},
{date:'2028-03-10',name:"Holika Dahan · Chaitanya Mahaprabhu Jayanti",message:"Celebrating Holika Dahan · Chaitanya Mahaprabhu Jayanti with learning, kindness and togetherness.",emoji:"🔥",accent:'#db2777',soft:'#fff1f7',decor:["🔥",'✨','🌼']},
{date:'2028-03-13',name:"Shivaji Maharaj Jayanti (regional)",message:"Celebrating Shivaji Maharaj Jayanti (regional) with learning, kindness and togetherness.",emoji:"🚩",accent:'#b15b25',soft:'#fff4e8',decor:["🚩",'✨','🌼']},
{date:'2028-03-14',name:"Meena Sankranti",message:"Celebrating Meena Sankranti with learning, kindness and togetherness.",emoji:"☀️",accent:'#b36a13',soft:'#fff6df',decor:["☀️",'✨','🌼']},
{date:'2028-03-17',name:"Sheetala Ashtami · Basoda",message:"Celebrating Sheetala Ashtami · Basoda with learning, kindness and togetherness.",emoji:"🌼",accent:'#8b5a28',soft:'#fff5e8',decor:["🌼",'✨','🌼']},
{date:'2028-03-20',name:"Parsi New Year",message:"Celebrating Parsi New Year with learning, kindness and togetherness.",emoji:"✨",accent:'#7c3aed',soft:'#f5f0ff',decor:["✨",'✨','🌼']},
{date:'2028-03-21',name:"Papamochani Ekadashi · Forests Day",message:"Celebrating Papamochani Ekadashi · Forests Day with learning, kindness and togetherness.",emoji:"🌳",accent:'#32764b',soft:'#eff8ed',decor:["🌳",'✨','🌼']},
{date:'2028-03-23',name:"Shaheed Diwas",message:"Celebrating Shaheed Diwas with learning, kindness and togetherness.",emoji:"🇮🇳",accent:'#16865d',soft:'#effcf5',decor:["🇮🇳",'✨','🌼']},
{date:'2028-03-27',name:"Ugadi · Gudi Padwa · Jhulelal Jayanti",message:"Celebrating Ugadi · Gudi Padwa · Jhulelal Jayanti with learning, kindness and togetherness.",emoji:"🌸",accent:'#39844c',soft:'#f0faed',decor:["🌸",'✨','🌼']},
{date:'2028-03-29',name:"Gangaur · Gauri Puja",message:"Celebrating Gangaur · Gauri Puja with learning, kindness and togetherness.",emoji:"🌸",accent:'#39844c',soft:'#f0faed',decor:["🌸",'✨','🌼']}
);
const start='2026-12-26',finish='2028-03-31',today=key(now);
if(today<start||today>finish)return;
const active=events.filter(e=>today>=e.date&&today<=(e.end||e.date)).slice(-1)[0];
if(!active)return;
const root=document.documentElement,body=document.body;
root.style.setProperty('--festival-accent',active.accent);root.style.setProperty('--festival-soft',active.soft);
body.classList.add('festival-mode');
const banner=document.createElement('aside');banner.className='festival-announcement';banner.setAttribute('role','status');banner.innerHTML='<span class="festival-mark" aria-hidden="true">'+active.emoji+'</span><span class="festival-message"><strong>'+active.name+'</strong> · '+active.message+'</span>';
const close=document.createElement('button');close.className='festival-close';close.type='button';close.setAttribute('aria-label','Dismiss festival message');close.textContent='×';close.addEventListener('click',()=>banner.remove());banner.append(close);
const anchor=document.querySelector('.navbar')||document.querySelector('.topbar')||body.firstElementChild;
if(anchor&&anchor.parentNode)anchor.insertAdjacentElement('afterend',banner);else body.prepend(banner);
if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&active.decor){
const layer=document.createElement('div');layer.className='festival-sparkle';layer.setAttribute('aria-hidden','true');
for(let i=0;i<12;i++){const bit=document.createElement('span');bit.textContent=active.decor[i%active.decor.length];bit.style.setProperty('--x',(i*8.7)+'%');bit.style.setProperty('--size',(13+(i%4)*5)+'px');bit.style.setProperty('--duration',(12+(i%5)*3)+'s');bit.style.setProperty('--delay',(-i*1.8)+'s');bit.style.setProperty('--drift',((i%2?1:-1)*(20+i*3))+'px');layer.append(bit)}
body.append(layer);
}
document.documentElement.dataset.festival=active.name;
})();
