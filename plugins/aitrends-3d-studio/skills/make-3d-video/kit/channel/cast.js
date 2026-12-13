// channel/cast.js — the channel's recurring cast. Lives outside projects so it survives project clean-up and is the same in every video.
// In a project: import { HERO, NURSE } from '/channel/cast.js';   export const JAY = { ...HERO, speaker: 'JAY' };   export const PATEL = { ...NURSE, speaker: 'NURSE PATEL' };
// `speaker` is the name used in the script: speech bubbles and lip-sync find the character by it.
// `pose` is the role's resting pose (T.character uses it when no pose is given); shots still pose every frame.

// The hero (2026-12-01, chosen by the user as "V3"; replaces the lime-puffer / platinum-hair hero, which was deleted on request):
// a Vietnamese student who reads as the hero at a glance among uniformed classmates. Big black anime hair (hairHi 0.22 keeps the
// tips dark; nobody else gets anime hair), white school shirt + red scarf knot, navy trousers, lime short sleeves, lime headband,
// lime cross-body bag, white sneakers with a lime stripe, a little self-lit (pop). Lime belongs to the hero only.
export const HERO = { top: 'tshirt', color: '#e3eaf4', collar: '#d8322e', tie: '#d8322e', buttons: '#9aa6ba', sleeves: '#b4f02e', legs: '#25304c', legCuff: null,
  shoes: '#f4f4f2', shoeSole: '#ffffff', shoeToe: '#8a90a0', shoeStripe: '#b4f02e', shoeCollar: '#2b2f3a', laces: true,
  hair: 'anime', hairColor: '#17141c', hairShade: '#2c3566', hairHi: 0.22, head: 'headband', headColor: '#b4f02e', bag: '#b4f02e', pop: 0.12 };

// ---------------------------------------------------------------- supporting cast by role
// Rules (style-bible.md → Characters): the costume tells the job at a glance; colours stay deep and muted; whites are dimmed
// (#d2d3da, never pure white); lime and anime hair belong to the hero only; classmates in uniform wear dimmed white (#d2d3da). Older people get ash-grey
// hair (#8e8a94, mid value), balding, grey brows, glasses, a cane or a stoop, never white hair.
const GREY = '#8e8a94';

// friends and family
export const BESTIE = { top: 'tshirt', color: '#2f6f6a', stripe: '#d8ccb4', skirt: '#533a78', hair: 'sidePony', hairColor: '#8a4426', lashes: true };   // the hero's best friend (a girl)
export const BRO = { top: 'dress', color: '#f29ab4', collar: '#fff4f6', bow: '#ffffff', hair: 'long', hairColor: '#17131a', lashes: true, blush: true, bag: '#f4ead8', shoes: '#f2ece4', pop: 0.15 };   // 1.0 (2026-11-11): the hero's girl friend: long black hair, pink dress, a little self-lit so she stands out among the extras; voice af_nova (brand.json voice.roles BRO)
export const RIVAL = { top: 'jacket', color: '#2c3e6e', sleeves: '#b0a68c', shirt: '#243158', hair: 'quiff', hairColor: '#2b2d3c' };
export const CLASSMATE = { top: 'tshirt', color: '#8d4a6b', collar: '#e0d4c8', skirt: '#3e3048', hair: 'fringe', hairColor: '#34262c', bow: '#b89c5c', lashes: true };
export const MOM = { top: 'dress', color: '#3f6a58', scarf: '#9c7a3a', hair: 'bob', hairColor: '#4a3226', lashes: true, shoes: '#3a2a26', scale: 1.06 };
export const DAD = { top: 'tshirt', color: '#2c4470', collar: '#3c5688', legs: '#8a7a5e', shoes: '#3a2a20', hair: 'short', hairColor: '#3a2a20', beard: '#6a5040', scale: 1.12 };
export const GRANDPA = { top: 'jacket', color: '#6a4a36', shirt: '#c8b8a0', buttons: '#c8b8a0', buttonsTop: 0.26, legs: '#5a5050', shoes: '#3a2a20', face: 'glasses',
  hair: 'balding', hairColor: GREY, mustache: GREY, brows: GREY, prop: 'cane', pose: 'hunchCane' };
export const GRANDMA = { top: 'jacket', color: '#6a4a5e', shirt: '#d8ccb8', buttons: '#d8ccb8', buttonsTop: 0.26, skirt: '#4a4048', skirtLen: 1.7, shoes: '#3a2a26', face: 'glasses',
  hair: 'bun', hairColor: GREY, brows: GREY, lashes: true, scale: 0.97, pose: 'hunch' };
// more teens: a second or third girl/boy in the same scenes and background students. Roster roles with one colour or hair change each,
// so a video never needs an outfit written from scratch (tools/cast_check.py flags any that is).
export const CLASSMATE_2 = { ...CLASSMATE, color: '#2c3e6e', collar: '#c8b8a0', hair: 'bob', hairColor: '#24181a', bow: null, scarf: '#9c7a3a' };   // navy tee, bob, gold scarf
export const CLASSMATE_3 = { ...CLASSMATE, color: '#5f6a2e', hair: 'bun', hairColor: '#2a1e1a', bow: null, face: 'glasses' };                     // olive tee, bun, glasses
export const BRO_2 = { top: 'hoodie', color: '#3f6a58', color2: '#2f5244', strings: '#e8dcc8', hair: 'short', hairColor: '#3a2a20' };                               // forest hoodie, short hair
export const RIVAL_2 = { ...RIVAL, color: '#2f6f6a', shirt: '#24504c', hair: 'sidePart', hairColor: '#2a2420' };                                    // teal jacket, side part
export const STUDENTS = [   // background students (crowds of named-less kids), in this order: pick by index, never invent new ones
  BRO_2,
  { ...CLASSMATE, color: '#7a3a34', hair: 'ponytail', hairColor: '#2a1e1a', bow: null },
  { ...RIVAL, color: '#33313f', shirt: '#26242e', hair: 'messy', hairColor: '#4a3226' },
  { ...BESTIE, color: '#5f6a2e', hair: 'fringe', hairColor: '#34262c' },
  RIVAL_2,
  { ...CLASSMATE, color: '#6a4a5e', hair: 'pigtails', hairColor: '#3a2620', bow: null },
];
export const LITTLE_SIB = { top: 'tshirt', color: '#a8843c', skirt: '#3e3048', hair: 'pigtails', hairColor: '#4a3226', lashes: true, kid: true };

// school
export const TEACHER_F = { top: 'jacket', color: '#5f6a2e', shirt: '#e0d4c8', skirt: '#33313f', shoes: '#2a2228', hair: 'lowBun', hairColor: '#34262c', face: 'glasses', lashes: true,
  lanyard: '#2c3e6e', prop: 'book', scale: 1.06 };
export const TEACHER_M = { top: 'suit', color: '#7a3a34', shirt: '#c8d0dc', sleeves: '#c8d0dc', tie: '#2c3e6e', legs: '#4a4a52', shoes: '#2a2228', hair: 'sidePart', hairColor: '#4a4450',
  lanyard: '#2c3e6e', prop: 'clipboard', scale: 1.1 };   // sweater vest over a shirt
export const TEACHER_VN = { top: 'aodai', color: '#5a6a9a', shirt: '#5a6a9a', legs: '#d4d2d8', shoes: '#2a2228', hair: 'long', hairColor: '#24181a', lashes: true, scale: 1.06 };   // áo dài, for Vietnamese stories
export const PRINCIPAL = { top: 'suit', color: '#3a3a4a', tie: '#6e2c30', legs: '#2a2a34', shoes: '#18181e', hair: 'balding', hairColor: '#3a3440', mustache: '#3a3440', belly: 1.18, scale: 1.14 };
export const COACH = { top: 'jacket', color: '#3f6a58', stripe: '#d8d0bc', legs: '#3f6a58', shoes: '#d8d4cc', head: 'cap', headColor: '#2f5244', hair: 'short', hairColor: '#2e241e',
  whistle: '#2a2a34', scale: 1.12, pose: 'handsOnHips' };

// hospital and emergency
export const DOCTOR = { top: 'labcoat', shirt: '#3f6a8a', tie: '#2c3e6e', legs: '#3a3a44', shoes: '#2a2228', hair: 'short', hairColor: '#2a2420', skirtLen: 0.72,
  stethoscope: true, nameTag: '#d8d4cc', scale: 1.08 };
export const NURSE = { top: 'scrubs', color: '#4a6a8a', shoes: '#c8c8d0', hair: 'ponytail', hairColor: '#3a2620', lashes: true, head: 'nurseCap', nameTag: '#d8d4cc', scale: 1.04 };
export const PARAMEDIC = { top: 'jacket', color: '#3a5a4a', legs: '#3a5a4a', shoes: '#1e1e24', hair: 'short', hairColor: '#2a2420', bands: '#b8b49a', patch: 'EMS', prop: 'medbag', scale: 1.1 };
export const POLICE = { top: 'tshirt', color: '#2a3a60', collar: '#2a3a60', legs: '#1c2440', shoes: '#141418', hair: 'short', hairColor: '#24201e', head: 'policeCap',
  badge: '#c8a85a', epaulettes: '#1c2848', belt: '#1e1e26', radio: true, buttons: '#1c2848', buttonsTop: 0.38, scale: 1.12, pose: 'handsOnBelt' };
export const FIREFIGHTER = { top: 'jacket', color: '#6a5a3a', legs: '#6a5a3a', shoes: '#18181e', head: 'fireHelmet', bands: '#c0b478', scale: 1.14 };

// work and town
export const GUARD = { top: 'tshirt', color: '#33313f', collar: '#33313f', legs: '#26242e', shoes: '#141418', head: 'cap', headColor: '#26242e', hair: 'short', hairColor: '#24201e',
  patch: 'SECURITY', belt: '#1e1e26', radio: true, prop: 'torch', scale: 1.12 };
export const CHEF = { top: 'jacket', color: '#bdb8b0', scarf: '#7a3a34', legs: '#3a3640', shoes: '#18181e', head: 'chefHat', buttons: '#8a8478', buttonRows: 2, belly: 1.12, scale: 1.1 };
export const CASHIER = { top: 'tshirt', color: '#8a5a3a', collar: '#8a5a3a', legs: '#3a3640', hair: 'fringe', hairColor: '#2a1e1a', lashes: true, apron: '#3f6a58', nameTag: '#d8d4cc', scale: 1.04 };
export const SCIENTIST = { top: 'labcoat', shirt: '#5f6a2e', legs: '#3a3a44', shoes: '#2a2228', hair: 'messy', hairColor: '#4a3a30', skirtLen: 0.72, goggles: true, scale: 1.06 };
export const WORKER = { top: 'tshirt', color: '#5a5a62', legs: '#3a4258', shoes: '#4a3626', head: 'hardhat', hiVis: '#b8743a', scale: 1.12 };
export const REPORTER = { top: 'suit', color: '#6a3a4a', shirt: '#e0d4c8', legs: '#33313f', shoes: '#2a2228', hair: 'bob', hairColor: '#3a2a24', lashes: true, prop: 'mic', scale: 1.04, pose: 'holdMic' };
export const SHADY = { top: 'suit', color: '#33313f', shirt: '#c8c4cc', tie: '#5e2230', hair: 'slick', hairColor: '#26232c', face: 'sunglasses', scale: 1.08 };   // stranger, shady boss

// Script words → role. The script check and the story breakdown use this to dress a named character for their job.
export const BAN_LON_ROLE = { ...HERO, ink: null, age: 38, top: 'shirt', color: '#dfe7f0', collar: '#c9d3e0', tie: null, buttons: '#9aa6ba', sleeves: null, bag: null, legs: '#34343f', hair: 'sidePart', head: null };   // 2.2 from video con_tu_tuong_lai: bố làm IT

// 4.2.0 — Vietnamese village summer (video "Nếu Lời Mẹ Dọa Biến Thành Sự Thật?"). Kids are age 10; the hero kid keeps the hero's side part.
// States are outfit fields (engine/vn42_people.js): { ...TEO, wet: 1, mud: 0.6, marks5: 'L', welts: 3 }.
// 4.3.0 footwear: roles wear what village people wore then (kids dép tổ ong, adults dép kẹp / quai hậu). Chân đất is a shot state:
// { ...TEO, barefoot: true } (or wet ≥ 0.5, lội ao), never a role default. Hair: mothers always wear a tidy low bun (no swinging strands); 'bunXo' only as a shot option.
export const TEO = { ink: 'TEO', speaker: 'TÈO', age: 10 };                      // áo phông vàng, quần đùi, dép tổ ong xanh da trời
export const TEO_DEP = { ink: 'TEO_DEP', speaker: 'TÈO', age: 10 };              // the same in white dép tổ ong
export const TI = { ink: 'TI', speaker: 'TÍ', age: 10 };                         // đầu đinh, áo phông cũ, dép tổ ong xanh
export const MOM_QUE = { ink: 'MOM_QUE', speaker: 'MẸ', scale: 1.06 };           // áo cánh, quần lụa đen, búi thấp gọn, dép quai hậu
export const MOM_QUE_XO = { ink: 'MOM_QUE_XO', speaker: 'MẸ', scale: 1.06 };     // búi gọn (búi xổ chỉ khi shot đặt hair:'bunXo'), dép kẹp
export const DAD_QUE = { ink: 'DAD_QUE', speaker: 'BỐ', scale: 1.12 };           // áo sơ mi trắng cộc tay, quần đùi, dép tông
// the pond double: Tèo's clothes and face, a little colder skin, always wet, never blinks, stands too straight (pose 'stiff' in vn42)
export const DOI_KIA = { ...TEO, speaker: 'ĐỨA KIA', skin: '#e1ebe6', wet: 0.8, barefoot: true, noBlink: true, cold: true };   // out of the pond: chân đất
// ma da (approved 05/12: look B) is NOT a cast character: it is drawn by engine/vn42_pond.js —
//   ghostWoman(st, o) the too-tall floating woman, hair over the face, optional one-eye peek; ghostHand(st, o) the white hand.
// Only under water, far and murky; the closest shot is hair + one eye. Looks A and C were dropped.

export const TEO_ROLE = { ...HERO, nv: 'teo', ink: 'TEO', speaker: 'TÈO', age: 10 };   // 2.2 from video me-doa-2: Tèo thật (hồi tưởng), áo phông vàng, quần đùi, dép tổ ong

export const TI_ROLE = { ...HERO, nv: 'ti', ink: 'TI', speaker: 'TÍ', age: 10 };   // 2.2 from video me-doa-2: Tí, đầu đinh, áo phông cũ, dép tổ ong xanh

export const MOM_QUE_ROLE = { ...MOM, nv: 'me', ink: 'MOM_QUE', speaker: 'MẸ', scale: 1.06, scar: 'L' };   // 2.2 from video me-doa-2: mẹ ở quê, áo cánh, tóc búi; sẹo bỏng cũ cổ chân trái (gieo #17, #43)

export const DAD_QUE_ROLE = { ...DAD, nv: 'bo', ink: 'DAD_QUE', speaker: 'BỐ', scale: 1.12 };   // 2.2 from video me-doa-2: bố ở quê, áo sơ mi trắng cộc tay

export const DOI_KIA_ROLE = { ...HERO, nv: 'kia', ink: 'TEO', age: 10, speaker: 'ĐỨA KIA', skin: '#e1ebe6', wet: 0.8, noBlink: true, cold: true };   // 2.2 from video me-doa-2: đứa kia (kẻ thế chỗ), như tập 1

export const TEO_MA_ROLE = { ...HERO, nv: 'mada', ink: 'TEO', speaker: 'TÈO', age: 10, maDa: 1, wet: 1, barefoot: true, weed: 0.3 };   // 2.2 from video me-doa-2: Tèo ma da dưới đáy ao (hồn, không thở): da trắng xanh, nhăn, ướt, chân đất

export const MOM_QUE_CHAN_ROLE = { ...MOM, nv: 'me', ink: 'MOM_QUE', speaker: 'MẸ', scale: 1.06, scar: 'L', barefoot: true };   // 2.2 from video me-doa-2: mẹ chân đất xuống bậc đá (#60–64), sẹo thấy rõ ở #62

export const BA_TU_ROLE = { ...GRANDMA, nv: 'batu', ink: {}, speaker: 'BÀ TƯ', age: 70, top: 'baba', color: '#3f4f80', shirt: null, buttons: null, skirt: null, skirtLen: null,
  legs: '#2a2830', legW: 1.2, shoes: null, sandal: '#4a3a30', sandalStyle: 'kep', hair: 'lowBun', hairColor: '#9a96a0', brows: '#9a96a0', lashes: true,
  face: null, head: 'nonMe', headColor: null, scale: 0.96 };   // 2.2 from video me-doa-2: bà Tư nhà bên, người già, nón mê đội lệch, rổ rau muống (#19–25)

export const NGUOI_LANG_ROLE = { ...WORKER, nv: 'bac', ink: 'NONG_DAN', speaker: null };   // 2.2 from video me-doa-2: người làng đội nón lá, phe phẩy nón

export const ROLES = {
  NGUOI_LANG_2_ROLE: ['người đàn bà làng đi qua bậc đá'],
  NGUOI_LANG_ROLE: ['người làng đội nón lá', 'phe phẩy nón'],
  BA_TU_ROLE: ['bà Tư nhà bên', 'người già', 'nón mê đội lệch', 'rổ rau muống (#19–25)'],
  MOM_QUE_CHAN_ROLE: ['mẹ chân đất xuống bậc đá (#60–64)', 'sẹo thấy rõ ở #62'],
  TEO_MA_ROLE: ['Tèo ma da dưới đáy ao (hồn', 'không thở): da trắng xanh', 'nhăn', 'ướt', 'chân đất'],
  DOI_KIA_ROLE: ['đứa kia (kẻ thế chỗ)', 'như tập 1'],
  DAD_QUE_ROLE: ['bố ở quê', 'áo sơ mi trắng cộc tay'],
  MOM_QUE_ROLE: ['mẹ ở quê', 'áo cánh', 'tóc búi; sẹo bỏng cũ cổ chân trái (gieo #17', '#43)'],
  TI_ROLE: ['Tí', 'đầu đinh', 'áo phông cũ', 'dép tổ ong xanh'],
  TEO_ROLE: ['Tèo thật (hồi tưởng)', 'áo phông vàng', 'quần đùi', 'dép tổ ong'],
  BAN_LON_ROLE: ['bố làm IT', 'người lớn áo sơ mi', 'ban lon', 'dân văn phòng'],
  BESTIE: ['best friend', 'bestie'], BRO: ['buddy', 'bro'], RIVAL: ['rival', 'bully'], CLASSMATE: ['classmate', 'crush', 'popular girl'],
  CLASSMATE_2: ['new girl', 'second girl'], CLASSMATE_3: ['lab partner', 'third girl'], BRO_2: ['second boy', 'teammate'], RIVAL_2: ['third boy'], STUDENTS: ['students', 'kids', 'crowd'],
  MOM: ['mom', 'mum', 'mother'], DAD: ['dad', 'father'], GRANDPA: ['grandpa', 'grandfather', 'old man'], GRANDMA: ['grandma', 'grandmother', 'old woman', 'old lady'],
  TEO: ['tèo', 'teo'], TI: ['tí', 'thằng tí'], MOM_QUE: ['mẹ ở quê', 'mẹ tèo'], DAD_QUE: ['bố ở quê', 'bố tèo'], DOI_KIA: ['đứa kia', 'bản sao', 'ma ao đội lốt'],
  LITTLE_SIB: ['little sister', 'little brother', 'baby sister', 'baby brother'],
  TEACHER_F: ['teacher', 'miss', 'mrs.', 'ms.'], TEACHER_M: ['teacher', 'mr.', 'sir'], TEACHER_VN: ['cô giáo', 'thầy giáo'], PRINCIPAL: ['principal', 'headmaster'], COACH: ['coach'],
  DOCTOR: ['doctor', 'dr.', 'surgeon'], NURSE: ['nurse'], PARAMEDIC: ['paramedic', 'ambulance', 'emt'], POLICE: ['police', 'cop', 'officer', 'detective'], FIREFIGHTER: ['firefighter', 'fireman'],
  GUARD: ['guard', 'security'], CHEF: ['chef', 'cook'], CASHIER: ['cashier', 'shopkeeper', 'clerk', 'waiter', 'waitress'], SCIENTIST: ['scientist', 'professor', 'researcher'],
  WORKER: ['worker', 'builder', 'construction'], REPORTER: ['reporter', 'journalist', 'news anchor'], SHADY: ['stranger', 'boss', 'scammer', 'dealer'],
};

// ---------------------------------------------------------------- old names (projects made before 0.2.3 import these; looks unchanged)
export const FRIEND = BRO;
export const GIRL = CLASSMATE;
export const GIRL2 = BESTIE;
export const PARENT = { top: 'dress', color: '#3f6a58', scarf: '#9c7a3a', hair: 'bun', hairColor: '#4a3226', scale: 1.08 };
export const NGUOI_LANG_2_ROLE = { ...PARENT, nv: 'co', ink: 'GANH_HANG', speaker: null };   // 2.2 from video me-doa-2: người đàn bà làng đi qua bậc đá
export const TEACHER = { top: 'suit', color: '#5f6a2e', shirt: '#d8d0bc', tie: '#6e2c30', hair: 'sidePart', hairColor: '#5c5660', face: 'glasses', scale: 1.08 };
export const STRANGER = SHADY;

// 3.4.0 — Vietnamese family on the age bodies (engine/age3d.js). One line per age: { ...DAD_VN, age: 13 }.
// The same face, glasses and hair colour carry the identity from baby to adult; only height, proportions and girth change.
export const BABY_VN = { top: 'tshirt', color: '#f6e7a8', legs: null, shoes: null, hair: 'messy', hairColor: '#17141c', blush: true, age: 1 };
export const KID_VN = { top: 'tshirt', color: '#f4f6fa', collar: '#d8322e', tie: '#d8322e', legs: '#25304c', shoes: '#f4f4f2', hair: 'short', hairColor: '#17141c', blush: true, age: 10 };   // white shirt, red scarf (khăn quàng đỏ)
export const DAD_VN = { top: 'tshirt', color: '#dfe6ef', collar: '#c9d3e2', legs: '#3a3a46', shoes: '#2e2a2a', hair: 'short', hairColor: '#17141c', face: 'glasses', age: 40 };

// 3.7.0 — flat inked people: every role's Vietnamese clothes, kept in engine/ink37_people.js (VN).
for (const [name, role] of Object.entries({ HERO, BESTIE, BRO, RIVAL, CLASSMATE, CLASSMATE_2, CLASSMATE_3, BRO_2, RIVAL_2, LITTLE_SIB, MOM, DAD, GRANDPA, GRANDMA, TEACHER_F, TEACHER_M, TEACHER_VN, PRINCIPAL, COACH, DOCTOR, NURSE, PARAMEDIC, POLICE, FIREFIGHTER, GUARD, CHEF, CASHIER, SCIENTIST, WORKER, REPORTER, SHADY, PARENT, TEACHER, BABY_VN, KID_VN, DAD_VN })) role.ink = name;
STUDENTS.forEach((role, i) => { if (![BRO_2, RIVAL_2].includes(role)) role.ink = 'STUDENT_' + i; });
