import portalTranslations from './portal-translations'

export const navigation = [
  ['Home', '/'], ['Game', '/game'], ['Classes', '/classes'], ['News', '/news'], ['Events', '/events'],
  ['Rankings', '/rankings'], ['Community', '/community'], ['Media', '/media'], ['Guides', '/guides'],
  ['Download', '/download'], ['Support', '/support'],
] as const

export const locales = [
  ['en', 'EN'], ['pt-BR', 'Português'], ['ko', '한국어'], ['zh-CN', '简体中文'], ['th', 'ไทย'], ['vi', 'Tiếng Việt'],
] as const

const shared = [...navigation.map(([name]) => name), 'Login', 'Register', 'Register now', 'Download game', 'Explore classes', 'Rise from', 'the shadows', 'The dark fantasy MMORPG', 'Enter a dark fantasy world of steel, shadow, and legend. Choose your weapon. Forge your legacy.', 'The latest from the realm', 'View all news', 'News & Updates', 'Announcements', 'Updates', 'Patch Notes']
export const localeOverrides: Record<string, Record<string, string>> = {}
const translations: Record<string, string[]> = {
  'pt-BR': ['Início','Jogo','Classes','Notícias','Eventos','Ranking','Comunidade','Mídia','Guias','Download','Suporte','Entrar','Cadastrar','Cadastre-se','Baixar o jogo','Explorar classes','Erga-se','das sombras','O MMORPG de fantasia sombria','Entre em um mundo de aço, sombras e lendas. Escolha sua arma. Forje seu legado.','Novidades do reino','Todas as notícias','Notícias e atualizações','Comunicados','Atualizações','Notas de atualização'],
  'pt-PT': ['Início','Jogo','Classes','Notícias','Eventos','Classificações','Comunidade','Multimédia','Guias','Transferir','Apoio','Iniciar sessão','Registar','Regista-te','Transferir o jogo','Explorar classes','Ergue-te','das sombras','O MMORPG de fantasia sombria','Entra num mundo de aço, sombras e lendas. Escolhe a tua arma. Forja o teu legado.','Novidades do reino','Todas as notícias','Notícias e atualizações','Comunicados','Atualizações','Notas de atualização'],
  ko: ['홈','게임','클래스','소식','이벤트','순위','커뮤니티','미디어','가이드','다운로드','고객 지원','로그인','가입','지금 가입','게임 다운로드','클래스 탐색','그림자에서','일어서라','다크 판타지 MMORPG','강철과 그림자, 전설의 세계에 들어오세요. 무기를 선택하고 당신의 전설을 만드세요.','왕국의 최신 소식','모든 소식','소식 및 업데이트','공지','업데이트','패치 노트'],
  'zh-CN': ['首页','游戏','职业','新闻','活动','排行榜','社区','媒体','指南','下载','支持','登录','注册','立即注册','下载游戏','探索职业','从阴影中','崛起','黑暗奇幻 MMORPG','踏入钢铁、暗影与传说的世界。选择你的武器，铸就你的传奇。','王国最新消息','查看所有新闻','新闻与更新','公告','更新','补丁说明'],
  th: ['หน้าแรก','เกม','คลาส','ข่าว','กิจกรรม','อันดับ','ชุมชน','สื่อ','คู่มือ','ดาวน์โหลด','ช่วยเหลือ','เข้าสู่ระบบ','สมัคร','สมัครเลย','ดาวน์โหลดเกม','สำรวจคลาส','ลุกขึ้น','จากเงามืด','MMORPG ดาร์กแฟนตาซี','ก้าวสู่โลกแห่งเหล็กกล้า เงามืด และตำนาน เลือกอาวุธแล้วสร้างตำนานของคุณ','ข่าวล่าสุดจากอาณาจักร','ดูข่าวทั้งหมด','ข่าวและอัปเดต','ประกาศ','อัปเดต','บันทึกแพตช์'],
  vi: ['Trang chủ','Trò chơi','Lớp','Tin tức','Sự kiện','Xếp hạng','Cộng đồng','Thư viện','Hướng dẫn','Tải xuống','Hỗ trợ','Đăng nhập','Đăng ký','Đăng ký ngay','Tải trò chơi','Khám phá lớp','Trỗi dậy','từ bóng tối','MMORPG kỳ ảo đen tối','Bước vào thế giới của thép, bóng tối và huyền thoại. Chọn vũ khí và tạo nên di sản của bạn.','Tin mới từ vương quốc','Xem tất cả tin','Tin tức và cập nhật','Thông báo','Cập nhật','Ghi chú bản vá'],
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

export type Weapon = { name: string; icon: string; image?: string; stageImages?: (string | undefined)[]; skillImages?: string[]; stages: string[] }
export type ClassFamily = { name: string; art: string; icon: string; iconImage?: string; role: string; description: string; weapons: Weapon[] }
const weaponCodes: Record<string,string> = {
  'Two-handed Sword':'TwoHandedSword',
  Spear:'Spear',
  'One-handed Sword':'OneHandedSword',
  'Twin Sword':'DualLongSword',
  Gauntlet:'Gauntlet',
  Bow:'Bow',
  Rapier:'Rapier',
  Staff:'MagicStaff',
  Wand:'MagicWand',
  Orb:'Orb',
  Cannon:'Cannon',
}
const grades = ['Grade1','Grade3','Grade4','Grade5','Grade6_Awakening']
const availableGrades: Record<string,string[]> = {
  'Two-handed Sword':['Grade1','Grade3','Grade5','Grade6_Awakening'],
  Spear:['Grade3','Grade4','Grade5','Grade6_Awakening'],
  'One-handed Sword':['Grade1','Grade3','Grade4','Grade5','Grade6_Awakening'],
  'Twin Sword':['Grade3','Grade4','Grade5','Grade6_Awakening'],
  Gauntlet:['Grade3','Grade4','Grade5','Grade6_Awakening'],
  Bow:['Grade1','Grade3','Grade4','Grade5','Grade6_Awakening'],
  Rapier:['Grade3','Grade4','Grade5','Grade6_Awakening'],
  Staff:['Grade1','Grade3','Grade4','Grade5','Grade6_Awakening'],
  Wand:['Grade3','Grade4','Grade5','Grade6_Awakening'],
  Orb:['Grade3','Grade4','Grade5','Grade6_Awakening'],
  Cannon:['Grade1','Grade3','Grade4','Grade5','Grade6_Awakening'],
}
const activeSkillIds: Record<string,string[]> = {
  Bow:['151001','151002','151004','151005','151006','151007','151009','151010','151011','151012','151013','151014','151015','151016'],
  Cannon:['211001','211002','211003','211004','211005','211006','211008','211009','211010','211011','211012','211013'],
  'Twin Sword':['141003','141004','141005','141006','141007','141008','141009','141010'],
  Gauntlet:['221003','221004','221005','221006','221007','221008','221009','221010','221012'],
  Staff:['171001','171002','171003','171004','171005','171006','171007','171008','171010','171011','171012','171013','171014'],
}
const weapon = (name: string, icon: string, ...stages: string[]): Weapon => ({
  name,
  icon,
  image: weaponCodes[name] && (name==='Cannon'?'/art/icons/PcClass_Cannon_Grade6.png':`/art/icons/PcClass_${weaponCodes[name]}_Grade3.png`),
  stageImages: weaponCodes[name] ? grades.map(grade=>availableGrades[name]?.includes(grade)?`/art/icons/PcClass_${weaponCodes[name]}_${grade}.png`:undefined) : undefined,
  skillImages: activeSkillIds[name]?.map(id=>`/art/icons/PcSkillPackGroup_Active_${weaponCodes[name]}_${id}.png`),
  stages,
})
export const families: ClassFamily[] = [
  { name: 'WARRIOR', art: 'warrior', icon: 'shield', role: 'Steel & resolve', description: 'A stalwart silhouette forged in heavy steel. Explore the Warrior’s greatblade and spear paths.', weapons: [
    weapon('Two-handed Sword','sword','Vanguard','General','Grand General','Eternal Commander','Awakening: Eternal Commander'),
    weapon('Spear','spear','Spearman','Impaler','Sin Impaler','Fatal Lord','Awakening: Fatal Lord'),
  ] },
  { name: 'SWORDMAN', art: 'swordman', icon: 'blades', iconImage: '/art/icons/PcClass_DualShortSword_Grade3.png', role: 'Precision & discipline', description: 'A study in precision, from shield-bearing swordplay to twin blades and armored fists.', weapons: [
    weapon('One-handed Sword','sword','Soldier','Knight','Royal Knight','Crusader','Awakening: Crusader'),
    weapon('Twin Sword','blades','Dualsword','Slayer','Mad Slayer','Bloody Enforcer','Awakening: Bloody Enforcer'),
    weapon('Gauntlet','fist','Breaker','Striker','Ascended Striker','Ultimate Martialist','Awakening: Ultimate Martialist'),
  ] },
  { name: 'HUNTER', art: 'hunter', icon: 'bow', role: 'Instinct & agility', description: 'Stalk the shadows. Explore the Hunter’s bow, dagger and rapier paths.', weapons: [
    weapon('Bow','bow','Archer','Sniper','Phantom Sniper','Storm Hawkeye','Awakening: Storm Hawkeye'),
    weapon('Dagger','dagger','Rouge','Assassin','Shadow Assassin','Soul Reaper','Awakening: Soul Reaper'),
    weapon('Rapier','spear','Fencer','Chaser','Dread Chaser','Prime Savior','Awakening: Prime Savior'),
  ] },
  { name: 'WITCH', art: 'witch', icon: 'spark', role: 'Mystery & magic', description: 'An enigmatic figure with three distinct arcane instruments: staff, wand and orb.', weapons: [
    weapon('Staff','staff','Professor','Mage','Archmage','Grand Wizard','Awakening: Grand Wizard'),
    weapon('Wand','wand','Scholar','Cleric','Saint Cleric','Divine Priest','Awakening: Divine Priest'),
    weapon('Orb','orb','Hexer','Trickster','Illusion Trickster','Mystic Luminary','Awakening: Mystic Luminary'),
  ] },
  { name: 'GUNNER', art: 'gunner', icon: 'cannon', role: 'Fire & force', description: 'A bronze-clad artillery specialist whose path revolves around the cannon.', weapons: [
    weapon('Cannon','cannon','Cannoner','Blaster','Tactical Blaster','Might Demolisher','Awakening: Mighty Demolisher'),
  ] },
]
export const familyIconImage = (family: ClassFamily) => family.iconImage ?? family.weapons[0].image

export type Story = { slug: string; category: string; title: string; summary: string; art: string; date?: string; startsAt?: string; endsAt?: string; requirements?: string; rewards?: string }
export const news: Story[] = [
  {slug:'welcome-to-crows-global', category:'Announcements', title:'Welcome to Crows Global', summary:'Explore the official portal, meet the five class families, and find your place in the shadows.', art:'citadel'},
  {slug:'choose-your-path', category:'Updates', title:'Class spotlight: Choose your path', summary:'Discover every weapon specialization and follow its progression from initiation to Awakening.', art:'battle'},
  {slug:'patch-notes-archive', category:'Patch Notes', title:'The patch notes archive', summary:'This is where official release notes and maintenance records will be published.', art:'dragon'},
]
export const events: Story[] = [
  {slug:'realm-events', category:'Upcoming', title:'Realm events', summary:'Official event schedules, participation requirements, and rewards will appear here once announced.', art:'battle'},
  {slug:'community-events', category:'Upcoming', title:'Community events', summary:'Check back for official announcements about community activities and dates.', art:'citadel'},
]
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
