import portalTranslations from './portal-translations'

export const navigation = [
  ['Home', '/'], ['Game', '/game'], ['Classes', '/classes'], ['News', '/news'], ['Events', '/events'],
  ['Rankings', '/rankings'], ['Community', '/community'], ['Media', '/media'], ['Guides', '/guides'],
  ['Support', '/support'],
] as const

export const locales = [
  ['en', 'EN'], ['pt-BR', 'Português'], ['ko', '한국어'], ['zh-CN', '简体中文'], ['th', 'ไทย'], ['vi', 'Tiếng Việt'],
] as const

const shared = [...navigation.map(([name]) => name), 'Login', 'Register', 'Register now', 'Download game', 'Explore classes', 'Stand tall.', 'Conquer all.', 'The call of the crows', 'Gather your allies, unleash your power, and shape the fate of a world forged through war. Your destiny begins in CROWS GLOBAL.', 'The latest from the realm', 'View all news', 'News & Events', 'Announcements', 'Updates', 'Patch Notes']
export const localeOverrides: Record<string, Record<string, string>> = {
  'pt-BR': { Contact: 'Contato', Email: 'E-mail', Discord: 'Discord', 'Talk to the team': 'Fale com a equipe' },
  'pt-PT': { Contact: 'Contacto', Email: 'E-mail', Discord: 'Discord', 'Talk to the team': 'Fale com a equipa' },
  ko: { Contact: '연락처', Email: '이메일', Discord: 'Discord', 'Talk to the team': '팀에 문의하기' },
  'zh-CN': { Contact: '联系我们', Email: '电子邮件', Discord: 'Discord', 'Talk to the team': '联系团队' },
  th: { Contact: 'ติดต่อ', Email: 'อีเมล', Discord: 'Discord', 'Talk to the team': 'พูดคุยกับทีมงาน' },
  vi: { Contact: 'Liên hệ', Email: 'Email', Discord: 'Discord', 'Talk to the team': 'Trò chuyện với đội ngũ' },
}
const translations: Record<string, string[]> = {
  'pt-BR': ['Início','Jogo','Classes','Notícias','Eventos','Ranking','Comunidade','Mídia','Guias','Suporte','Entrar','Cadastrar','Cadastre-se','Baixar o jogo','Explorar classes','Mantenha-se firme.','Conquiste tudo.','O chamado dos corvos','Reúna seus aliados, libere seu poder e molde o destino de um mundo forjado pela guerra. Seu destino começa em CROWS GLOBAL.','Novidades do reino','Todas as notícias','Notícias e eventos','Comunicados','Atualizações','Notas de atualização'],
  'pt-PT': ['Início','Jogo','Classes','Notícias','Eventos','Classificações','Comunidade','Multimédia','Guias','Apoio','Iniciar sessão','Registar','Regista-te','Transferir o jogo','Explorar classes','Mantém-te firme.','Conquista tudo.','O chamamento dos corvos','Reúne os teus aliados, liberta o teu poder e molda o destino de um mundo forjado pela guerra. O teu destino começa em CROWS GLOBAL.','Novidades do reino','Todas as notícias','Notícias e eventos','Comunicados','Atualizações','Notas de atualização'],
  ko: ['홈','게임','클래스','소식','이벤트','순위','커뮤니티','미디어','가이드','고객 지원','로그인','가입','지금 가입','게임 다운로드','클래스 탐색','우뚝 서라.','모두 정복하라.','까마귀들의 부름','동료들과 힘을 모아 전쟁으로 빚어진 세계의 운명을 바꿔라. 당신의 운명은 CROWS GLOBAL에서 시작된다.','왕국의 최신 소식','모든 소식','소식 및 이벤트','공지','업데이트','패치 노트'],
  'zh-CN': ['首页','游戏','职业','新闻','活动','排行榜','社区','媒体','指南','支持','登录','注册','立即注册','下载游戏','探索职业','屹立不倒。','征服一切。','群鸦的召唤','集结盟友，释放力量，改写这片由战争铸造的世界命运。你的命运始于 CROWS GLOBAL。','王国最新消息','查看所有新闻','新闻与活动','公告','更新','补丁说明'],
  th: ['หน้าแรก','เกม','คลาส','ข่าว','กิจกรรม','อันดับ','ชุมชน','สื่อ','คู่มือ','ช่วยเหลือ','เข้าสู่ระบบ','สมัคร','สมัครเลย','ดาวน์โหลดเกม','สำรวจคลาส','ยืนหยัดอย่างสง่างาม','พิชิตทุกสิ่ง','เสียงเรียกแห่งเหล่ากา','รวมพลังกับพันธมิตร ปลดปล่อยพลังของคุณ และกำหนดชะตาของโลกที่หล่อหลอมด้วยสงคราม จุดเริ่มต้นชะตาของคุณอยู่ที่ CROWS GLOBAL','ข่าวล่าสุดจากอาณาจักร','ดูข่าวทั้งหมด','ข่าวสารและกิจกรรม','ประกาศ','อัปเดต','บันทึกแพตช์'],
  vi: ['Trang chủ','Trò chơi','Lớp','Tin tức','Sự kiện','Xếp hạng','Cộng đồng','Thư viện','Hướng dẫn','Hỗ trợ','Đăng nhập','Đăng ký','Đăng ký ngay','Tải trò chơi','Khám phá lớp','Đứng vững hiên ngang.','Chinh phục tất cả.','Tiếng gọi của bầy quạ','Tập hợp đồng minh, giải phóng sức mạnh và định đoạt số phận của thế giới được tôi luyện bởi chiến tranh. Định mệnh của bạn bắt đầu tại CROWS GLOBAL.','Tin mới từ vương quốc','Xem tất cả tin','Tin tức và sự kiện','Thông báo','Cập nhật','Ghi chú bản vá'],
}
const formKeys = ['Username','Email address','Username or email','Password','Confirm password','Remember me','Forgot password?','Show password','Hide password','Send request','Send ticket','Search','All','Continue','Subject','Message','Category']
const formTranslations: Record<string, string[]> = {
  'pt-BR': ['Nome de usuário','E-mail','Usuário ou e-mail','Senha','Confirmar senha','Lembrar de mim','Esqueceu a senha?','Mostrar senha','Ocultar senha','Enviar solicitação','Enviar chamado','Pesquisar','Tudo','Continuar','Assunto','Mensagem','Categoria'],
  'pt-PT': ['Nome de utilizador','Endereço de e-mail','Utilizador ou e-mail','Palavra-passe','Confirmar palavra-passe','Manter sessão','Esqueceste a palavra-passe?','Mostrar palavra-passe','Ocultar palavra-passe','Enviar pedido','Enviar pedido de apoio','Pesquisar','Tudo','Continuar','Assunto','Mensagem','Categoria'],
  ko: ['사용자 이름','이메일 주소','사용자 이름 또는 이메일','비밀번호','비밀번호 확인','로그인 유지','비밀번호를 잊으셨나요?','비밀번호 표시','비밀번호 숨기기','요청 보내기','문의 보내기','검색','전체','계속','제목','메시지','분류'],
  'zh-CN': ['用户名','电子邮箱','用户名或邮箱','密码','确认密码','记住我','忘记密码？','显示密码','隐藏密码','发送请求','提交工单','搜索','全部','继续','主题','消息','类别'],
  th: ['ชื่อผู้ใช้','อีเมล','ชื่อผู้ใช้หรืออีเมล','รหัสผ่าน','ยืนยันรหัสผ่าน','จดจำฉัน','ลืมรหัสผ่าน?','แสดงรหัสผ่าน','ซ่อนรหัสผ่าน','ส่งคำขอ','ส่งคำร้อง','ค้นหา','ทั้งหมด','ดำเนินการต่อ','เรื่อง','ข้อความ','หมวดหมู่'],
  vi: ['Tên người dùng','Địa chỉ email','Tên người dùng hoặc email','Mật khẩu','Xác nhận mật khẩu','Ghi nhớ tôi','Quên mật khẩu?','Hiện mật khẩu','Ẩn mật khẩu','Gửi yêu cầu','Gửi phiếu hỗ trợ','Tìm kiếm','Tất cả','Tiếp tục','Chủ đề','Tin nhắn','Danh mục'],
}
export function translate(locale: string, value: string) {
  return localeOverrides[locale]?.[value] ?? portalTranslations[locale]?.[value] ?? translations[locale]?.[shared.indexOf(value)] ?? formTranslations[locale]?.[formKeys.indexOf(value)] ?? value
}

type BrowserTranslator = { translate: (text:string) => Promise<string> }
type BrowserTranslatorAPI = {
  availability: (options:{sourceLanguage:string;targetLanguage:string})=>Promise<string>
  create: (options:{sourceLanguage:string;targetLanguage:string})=>Promise<BrowserTranslator>
}
const translatorCache = new Map<string, Promise<BrowserTranslator | undefined>>()
const messageCache = new Map<string, Promise<string>>()
export function autoTranslate(locale:string, value:string) {
  const Manual = translate(locale,value)
  if(locale==='en'||Manual!==value)return Promise.resolve(Manual)
  const api=(window as Window & {Translator?:BrowserTranslatorAPI}).Translator
  if(!api)return Promise.resolve(value)
  const key=`${locale}:${value}`
  if(!messageCache.has(key)){
    if(!translatorCache.has(locale)){
      const options={sourceLanguage:'en',targetLanguage:locale==='zh-CN'?'zh':locale.split('-')[0]}
      translatorCache.set(locale,api.availability(options).then(status=>status==='available'?api.create(options):undefined).catch(()=>undefined))
    }
    messageCache.set(key,translatorCache.get(locale)!.then(engine=>engine?.translate(value) ?? value).catch(()=>value))
  }
  return messageCache.get(key)!
}

export type WeaponSkill = { name: string; image?: string }
export type Weapon = { name: string; icon: string; image?: string; stageImages?: (string | undefined)[]; stageCharacterImages?: (string | undefined)[]; stageCharacterVideos?: (string | undefined)[]; skills?: WeaponSkill[]; skillPreviews?: string[]; stages: string[] }
export type ClassFamily = { name: string; art: string; image?: string; icon: string; iconImage?: string; role: string; description: string; weapons: Weapon[] }
const weaponCodes: Record<string,string> = {
  'Two-handed Sword':'TwoHandedSword',
  Spear:'Spear',
  'One-handed Sword':'OneHandedSword',
  'Twin Sword':'DualLongSword',
  Gauntlet:'Gauntlet',
  Bow:'Bow',
  Dagger:'DualShortSword',
  Rapier:'Rapier',
  Staff:'MagicStaff',
  Wand:'MagicWand',
  Orb:'Orb',
  Cannon:'Cannon',
}
const stageGrades: Record<string,string[]> = {
  'Two-handed Sword':['Grade1','Grade3','Grade5','Grade6','Grade6_Awakening'],
  Spear:['Grade3','Grade4','Grade5','Grade6','Grade6_Awakening'],
  'One-handed Sword':['Grade1','Grade3','Grade4','Grade5','Grade6_Awakening'],
  'Twin Sword':['Grade3','Grade4','Grade5','Grade6','Grade6_Awakening'],
  Gauntlet:['Grade3','Grade4','Grade5','Grade6','Grade6_Awakening'],
  Bow:['Grade1','Grade3','Grade4','Grade5','Grade6_Awakening'],
  Dagger:['Grade3','Grade4','Grade5','Grade6','Grade6_Awakening'],
  Rapier:['Grade3','Grade4','Grade5','Grade6','Grade6_Awakening'],
  Staff:['Grade1','Grade3','Grade4','Grade5','Grade6_Awakening'],
  Wand:['Grade3','Grade4','Grade5','Grade6','Grade6_Awakening'],
  Orb:['Grade3','Grade4','Grade5','Grade6','Grade6_Awakening'],
  Cannon:['Grade1','Grade3','Grade4','Grade5','Grade6_Awakening'],
}
const stageCharacterGrades: Record<string,(string | undefined)[]> = {
  Spear:['Grade3','Grade4','Grade5',undefined,'Grade6_Awakening'],
}
const activeSkillIds: Record<string,string[]> = {
  'Two-handed Sword':['111001','111002','111003','111004','111005','111006','111008','111009','111010'],
  Spear:['121003','121004','121006','121007','121008','121009','121010','121011'],
  Bow:['151001','151002','151004','151005','151006','151007','151009','151010','151011','151012','151013','151014','151015','151016'],
  Cannon:['211001','211002','211003','211004','211005','211006','211008','211009','211010','211011','211012','211013'],
  'Twin Sword':['141003','141004','141005','141006','141007','141008','141009','141010'],
  Dagger:['161003','161004','161005','161006','161007','161008','161009'],
  Gauntlet:['221003','221004','221005','221006','221007','221008','221009','221010','221012'],
  Staff:['171001','171002','171003','171004','171005','171006','171007','171008','171010','171011','171012','171013','171014'],
}
const skillPreviewFiles: Record<string,string[]> = {
  'Two-handed Sword':['TwoHandedSword_Grade5_Active_TwoHandedSword_111010_R.webm','TwoHandedSword_Grade6_Active_TwoHandedSword_111009.webm','TwoHandedSword_Grade6_PcPassiveSkill_TwohandedSword_ConditionSkill13_114015.webm'],
  Spear:['Spear_Grade6_Active_Spear_121010.webm','Spear_Grade6_Active_Spear_121011.webm','Spear_Grade6_PcPassiveSkill_Spear_ConditionSkill08_124010.webm'],
  'One-handed Sword':['OneHandedSword_Grade6_Active_OneHandedSword_131008.webm','OneHandedSword_Grade6_PcPassiveSkill_OneHandedSword_ConditionSkill17_134019.webm','OneHandedSword_Grade6_PcPassiveSkill_OneHandedSword_ConditionSkill18_134020.webm'],
  'Twin Sword':['DualLongSword_Grade6_Active_DualLongSword_141009.webm','DualLongSword_Grade6_PcPassiveSkill_DualLongSword_ConditionSkill13_144015.webm','DualLongSword_Grade6_PcPassiveSkill_DualLongSword_ConditionSkill14_144016.webm'],
  Gauntlet:['Gauntlet_Grade6_Active_Gauntlet_221009.webm','Gauntlet_Grade6_ConditionSkill_Gauntlet_224007.webm','Gauntlet_Grade6_ConditionSkill_Gauntlet_224008.webm'],
  Bow:['Bow_Grade6_Active_Bow_151013.webm','Bow_Grade6_Active_Bow_151014.webm','Bow_Grade6_PcPassiveSkill_Bow_ConditionSkill11_154012.webm'],
  Dagger:['DualShortSword_Grade6_Active_DualShortSword_161009.webm','DualShortSword_Grade6_PcPassiveSkill_DualShortSword_ConditionSkill12_164014.webm','DualShortSword_Grade6_PcPassiveSkill_DualShortSword_ConditionSkill13_164015.webm'],
  Rapier:['Rapier_Grade6_Rapier_191008.webm','Rapier_Grade6_Rapier_191010.webm','Rapier_Grade6_Rapier_194003.webm'],
  Staff:['MagicStaff_Grade6_Active_MagicStaff_171013.webm','MagicStaff_Grade6_Buff_MagicStaff_172004.webm','MagicStaff_Grade6_Buff_MagicStaff_172006.webm'],
  Wand:['MagicWand_Grade6_Active_MagicWand_181006.webm','MagicWand_Grade6_Buff_MagicWand_182017.webm','MagicWand_Grade6_PcPassiveSkill_MagicWand_ConditionSkill10_184010.webm'],
  Orb:['Orb_Grade6_Orb_201011_M26.webm','Orb_Grade6_Orb_202004_M26.webm','Orb_Grade6_Orb_204009_M26.webm'],
  Cannon:['Cannon_Grade6_Active_Cannon_211013.webm','Cannon_Grade6_Active_Cannon_212005.webm','Cannon_Grade6_Active_Cannon_212006.webm'],
}
const defaultSkillNames = ['Weapon attack','Precision','Sweep','Guard','Surge','Impact','Awakening']
const weapon = (name: string, icon: string, ...stages: string[]): Weapon => ({
  name,
  icon,
  image: weaponCodes[name] && (name==='Cannon'?'/art/icons/PcClass_Cannon_Grade6.png':`/art/icons/PcClass_${weaponCodes[name]}_Grade3.png`),
  stageImages: weaponCodes[name] ? stageGrades[name]?.map(grade=>`/art/icons/PcClass_${weaponCodes[name]}_${grade}.png`) : undefined,
  stageCharacterImages: weaponCodes[name] ? (stageCharacterGrades[name] ?? stageGrades[name])?.map(grade=>grade?`/art/icons/PcClass_${weaponCodes[name]}_${grade}.webp`:undefined) : undefined,
  stageCharacterVideos: weaponCodes[name] ? stageGrades[name]?.map(grade=>`/art/icons/PcClass_${weaponCodes[name]}_${grade}.webm`) : undefined,
  skills: activeSkillIds[name]?.map((id,i)=>({name:`Skill ${String(i+1).padStart(2,'0')}`,image:`/art/icons/PcSkillPackGroup_Active_${weaponCodes[name]}_${id}.png`})) ?? defaultSkillNames.map(skill=>({name:skill})),
  skillPreviews: (skillPreviewFiles[name] ?? []).map(file=>`/art/skill-preview/${file}`),
  stages,
})
export const families: ClassFamily[] = [
  { name: 'WARRIOR', art: 'warrior', image: '/art/EternalCommander-Male.webp', icon: 'shield', role: 'Steel & resolve', description: 'A stalwart silhouette forged in heavy steel. Explore the Warrior’s greatblade and spear paths.', weapons: [
    weapon('Two-handed Sword','sword','Vanguard','General','Grand General','Eternal Commander','Awakening: Eternal Commander'),
    weapon('Spear','spear','Spearman','Impaler','Sin Impaler','Fatal Lord','Awakening: Fatal Lord'),
  ] },
  { name: 'SWORDMAN', art: 'swordman', image: '/art/Crusader-Male.webp', icon: 'blades', iconImage: '/art/icons/PcClass_DualShortSword_Grade3.png', role: 'Precision & discipline', description: 'A study in precision, from shield-bearing swordplay to twin blades and armored fists.', weapons: [
    weapon('One-handed Sword','sword','Soldier','Knight','Royal Knight','Crusader','Awakening: Crusader'),
    weapon('Twin Sword','blades','Dualsword','Slayer','Mad Slayer','Bloody Enforcer','Awakening: Bloody Enforcer'),
    weapon('Gauntlet','fist','Breaker','Striker','Ascended Striker','Ultimate Martialist','Awakening: Ultimate Martialist'),
  ] },
  { name: 'HUNTER', art: 'hunter', image: '/art/StormHawkEye-Male.webp', icon: 'bow', role: 'Instinct & agility', description: 'Stalk the shadows. Explore the Hunter’s bow, dagger and rapier paths.', weapons: [
    weapon('Bow','bow','Archer','Sniper','Phantom Sniper','Storm Hawkeye','Awakening: Storm Hawkeye'),
    weapon('Dagger','dagger','Rouge','Assassin','Shadow Assassin','Soul Reaper','Awakening: Soul Reaper'),
    weapon('Rapier','spear','Fencer','Chaser','Dread Chaser','Prime Savior','Awakening: Prime Savior'),
  ] },
  { name: 'WITCH', art: 'witch', image: '/art/MysticLuminary-Female.webp', icon: 'spark', role: 'Mystery & magic', description: 'An enigmatic figure with three distinct arcane instruments: staff, wand and orb.', weapons: [
    weapon('Staff','staff','Professor','Mage','Archmage','Grand Wizard','Awakening: Grand Wizard'),
    weapon('Wand','wand','Scholar','Cleric','Saint Cleric','Divine Priest','Awakening: Divine Priest'),
    weapon('Orb','orb','Hexer','Trickster','Illusion Trickster','Mystic Luminary','Awakening: Mystic Luminary'),
  ] },
  { name: 'GUNNER', art: 'gunner', image: '/art/MightyDemolisher-Male.webp', icon: 'cannon', role: 'Fire & force', description: 'A bronze-clad artillery specialist whose path revolves around the cannon.', weapons: [
    weapon('Cannon','cannon','Cannoner','Blaster','Tactical Blaster','Might Demolisher','Awakening: Mighty Demolisher'),
  ] },
]
export const featuredWeaponByFamily: Record<string,string> = {
  WARRIOR:'Two-handed Sword',
  SWORDMAN:'Gauntlet',
  HUNTER:'Bow',
  WITCH:'Orb',
  GUNNER:'Cannon',
}
export const familyIconImage = (family: ClassFamily) => family.iconImage ?? family.weapons[0].image

export type Story = { slug: string; category: string; title: string; summary: string; art: string; image?: string; date?: string; startsAt?: string; endsAt?: string; requirements?: string; rewards?: string }
export const guides: Story[] = [
  {slug:'first-steps', category:'Beginner', title:'Your first steps', summary:'Start by browsing the five class families, then explore the paths tied to each weapon.', art:'citadel'},
  {slug:'class-families', category:'Characters', title:'The five class families', summary:'Compare Warrior, Swordman, Hunter, Witch and Gunner in the class compendium.', art:'warrior'},
  {slug:'weapon-progression', category:'Weapons', title:'Weapon progression explained', summary:'Select a weapon to view its five supplied stages, ending with Awakening.', art:'battle'},
  {slug:'gear-index', category:'Equipment', title:'Equipment index', summary:'Official equipment and item entries are not yet available.', art:'gunner'},
  {slug:'item-catalog', category:'Items', title:'Item catalog', summary:'The catalog will be populated when official item information is available.', art:'swordman'},
  {slug:'bestiary', category:'Monsters', title:'Bestiary', summary:'Official creature profiles are not yet available. Artwork is conceptual.', art:'dragon'},
  {slug:'portal-tutorial', category:'Tutorials', title:'Using the class compendium', summary:'Select a family icon, choose one of its weapons, then select a stage or skill preview.', art:'hunter'},
  {slug:'portal-tips', category:'Gameplay Tips', title:'Find the information you need', summary:'Use guide categories for focused results or search for a specific weapon progression.', art:'witch'},
]
export const features = [
  ['PvP Combat','battle'], ['PvE Gameplay','dragon'], ['Guild Wars','battle'], ['Dungeons','dragon'],
  ['World Bosses','dragon'], ['Exploration','citadel'], ['Multiplayer','citadel'], ['Character Progression','warrior'],
]
