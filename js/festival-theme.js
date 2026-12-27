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
