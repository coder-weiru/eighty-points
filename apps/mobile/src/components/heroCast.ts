/** Who the heroes are, per world, and which figure or bot seat each one takes. No drawing here, so it can be tested. */
import type { Figure } from '@eighty-points/protocol';
import type { WorldId } from '../lib/themes';

export type HeroId =
  | 'liubei' | 'guanyu' | 'zhangfei' | 'zhuge' | 'caocao' | 'zhaoyun' | 'sunquan'
  | 'lubu' | 'zhouyu' | 'simayi' | 'huangzhong'
  | 'captain' | 'sniper' | 'engineer' | 'radioman' | 'medic' | 'yuefei' | 'liqingzhao'
  | 'diqing' | 'hanshizhong' | 'lianghongyu' | 'zhongshizhong'
  | 'songjiang' | 'wusong' | 'luzhishen' | 'linchong' | 'likui' | 'wuyong' | 'husanniang'
  | 'yanqing' | 'huarong' | 'gongsunsheng' | 'sunerniang'
  | 'baoyu' | 'daiyu' | 'baochai' | 'xifeng' | 'liulaolao' | 'xiangyun' | 'tanchun'
  | 'qingwen' | 'xiren' | 'pinger' | 'zijuan'
  | 'tangseng' | 'wukong' | 'bajie' | 'shaseng' | 'longma' | 'guanyin' | 'honghaier'
  | 'niumowang' | 'tieshan' | 'jinjiao' | 'baigujing';

export type Hat =
  | 'crown' | 'scholar' | 'hood' | 'helmet' | 'pheasant' | 'headband' | 'cap' | 'beret' | 'ghillie' | 'combat' | 'headset' | 'medic' | 'bun' | 'bald'
  | 'goldcrown' | 'updo' | 'phoenix' | 'kerchief' | 'vairocana' | 'circlet' | 'pigears' | 'dragonhorns' | 'veil' | 'tufts' | 'bullhorns' | 'goldhorn';
export type Beard = 'none' | 'long' | 'bristly' | 'goatee' | 'mustache' | 'whiteLong' | 'purple' | 'stubble' | 'mask' | 'redBristly';
/** A non-human face drawn over the round face. */
export type Face = 'monkey' | 'pig' | 'dragon' | 'bull';
export type Weapon =
  | 'swords' | 'blade' | 'spear' | 'fan' | 'sword' | 'lance' | 'halberd' | 'bow' | 'flute' | 'scroll' | 'saber'
  | 'binoculars' | 'rifle' | 'wrench' | 'radio' | 'medkit' | 'brush' | 'drumsticks' | 'axes' | 'monkspade'
  | 'jade' | 'hoe' | 'roundfan' | 'abacus' | 'basket' | 'peony' | 'kite' | 'teapot'
  | 'ringstaff' | 'goldstaff' | 'rake' | 'pearl' | 'vase' | 'firespear' | 'palmfan' | 'gourd';

export type Hero = {
  name: string;
  zh: string;
  skin: string;
  hat: Hat;
  hatColor: string;
  plume?: string;
  beard: Beard;
  robe: string;
  trim: string;
  armor: boolean;
  weapon: Weapon;
  /** Modern camouflage uniform and vest instead of a robe. */
  modern?: boolean;
  face?: Face;
  /** Flower or tassel colour in the hair. */
  flower?: string;
  /** A string of prayer beads round the neck. */
  beads?: boolean;
};

const SKIN = '#f3c9a0';
export const BLACK = '#1d1a18';

export const HEROES: Record<HeroId, Hero> = {
  liubei: { name: 'Liu Bei', zh: '刘备', skin: SKIN, hat: 'crown', hatColor: '#d4a537', beard: 'mustache', robe: '#2f6f3e', trim: '#e8c86a', armor: false, weapon: 'swords' },
  guanyu: { name: 'Guan Yu', zh: '关羽', skin: '#c8443a', hat: 'hood', hatColor: '#2e7d4f', beard: 'long', robe: '#2e7d4f', trim: '#d4a537', armor: true, weapon: 'blade' },
  zhangfei: { name: 'Zhang Fei', zh: '张飞', skin: '#e2b48a', hat: 'headband', hatColor: '#222', beard: 'bristly', robe: '#3a3a44', trim: '#b23a3a', armor: true, weapon: 'spear' },
  zhuge: { name: 'Zhuge Liang', zh: '诸葛亮', skin: SKIN, hat: 'scholar', hatColor: '#2b2b33', beard: 'goatee', robe: '#f1ede2', trim: '#3d5a80', armor: false, weapon: 'fan' },
  caocao: { name: 'Cao Cao', zh: '曹操', skin: SKIN, hat: 'cap', hatColor: '#1f2a44', beard: 'goatee', robe: '#1f2a44', trim: '#c9a227', armor: true, weapon: 'sword' },
  zhaoyun: { name: 'Zhao Yun', zh: '赵云', skin: SKIN, hat: 'helmet', hatColor: '#e9eef2', plume: '#d62f3a', beard: 'none', robe: '#e9eef2', trim: '#7fa7c9', armor: true, weapon: 'lance' },
  sunquan: { name: 'Sun Quan', zh: '孙权', skin: SKIN, hat: 'crown', hatColor: '#d4a537', beard: 'purple', robe: '#b2312f', trim: '#e8c86a', armor: true, weapon: 'saber' },
  lubu: { name: 'Lü Bu', zh: '吕布', skin: SKIN, hat: 'pheasant', hatColor: '#c9a227', plume: '#8a3b2a', beard: 'none', robe: '#6b2230', trim: '#c9a227', armor: true, weapon: 'halberd' },
  zhouyu: { name: 'Zhou Yu', zh: '周瑜', skin: SKIN, hat: 'cap', hatColor: '#b2312f', beard: 'none', robe: '#d9534f', trim: '#f5f0e1', armor: false, weapon: 'flute' },
  simayi: { name: 'Sima Yi', zh: '司马懿', skin: '#ecc39b', hat: 'scholar', hatColor: '#3b2a4a', beard: 'goatee', robe: '#4b3260', trim: '#b9a6d1', armor: false, weapon: 'scroll' },
  huangzhong: { name: 'Huang Zhong', zh: '黄忠', skin: '#e6bf98', hat: 'helmet', hatColor: '#c9a227', plume: '#d62f3a', beard: 'whiteLong', robe: '#8a6d2b', trim: '#f2d98b', armor: true, weapon: 'bow' },
  // Time-Travel Squad: original characters. English uses their call signs; Chinese uses their names:
  // 郑北辰 the captain, 苏一枪 "one-shot" Su, 鲁大锤 "big hammer" Lu, 何收到 "copy that" He, 白小药 "little pill" Bai.
  captain: { name: 'Captain', zh: '郑北辰', skin: SKIN, hat: 'beret', hatColor: '#a3262e', beard: 'stubble', robe: '#5b6b3a', trim: '#3d4a26', armor: false, weapon: 'binoculars', modern: true },
  sniper: { name: 'Sniper', zh: '苏一枪', skin: '#e9bd93', hat: 'ghillie', hatColor: '#4f6b2f', beard: 'none', robe: '#4f6b2f', trim: '#2f421b', armor: false, weapon: 'rifle', modern: true },
  engineer: { name: 'Engineer', zh: '鲁大锤', skin: '#e2b48a', hat: 'combat', hatColor: '#6b6f3c', beard: 'bristly', robe: '#6b6f3c', trim: '#40431f', armor: false, weapon: 'wrench', modern: true },
  radioman: { name: 'Radio', zh: '何收到', skin: SKIN, hat: 'headset', hatColor: '#5b6b3a', beard: 'none', robe: '#5b6b3a', trim: '#3d4a26', armor: false, weapon: 'radio', modern: true },
  medic: { name: 'Doc', zh: '白小药', skin: '#f6d2ae', hat: 'medic', hatColor: '#eef0ea', beard: 'none', robe: '#677a4a', trim: '#43532c', armor: false, weapon: 'medkit', modern: true },
  yuefei: { name: 'Yue Fei', zh: '岳飞', skin: SKIN, hat: 'helmet', hatColor: '#c9a227', plume: '#d62f3a', beard: 'mustache', robe: '#a3262e', trim: '#e8c86a', armor: true, weapon: 'spear' },
  liqingzhao: { name: 'Li Qingzhao', zh: '李清照', skin: '#f8dcc0', hat: 'bun', hatColor: '#1d1a18', beard: 'none', robe: '#7fa7c9', trim: '#f1ede2', armor: false, weapon: 'brush' },
  diqing: { name: 'Di Qing', zh: '狄青', skin: SKIN, hat: 'helmet', hatColor: '#8a8578', plume: '#1d1a18', beard: 'mask', robe: '#3a3a44', trim: '#b08d57', armor: true, weapon: 'halberd' },
  hanshizhong: { name: 'Han Shizhong', zh: '韩世忠', skin: '#e2b48a', hat: 'helmet', hatColor: '#c9a227', plume: '#2e7d4f', beard: 'goatee', robe: '#2e5a7d', trim: '#e8c86a', armor: true, weapon: 'blade' },
  lianghongyu: { name: 'Liang Hongyu', zh: '梁红玉', skin: '#f8dcc0', hat: 'bun', hatColor: '#1d1a18', beard: 'none', robe: '#c8443a', trim: '#e8c86a', armor: true, weapon: 'drumsticks' },
  // Water Margin: the outlaws of Liangshan.
  songjiang: { name: 'Song Jiang', zh: '宋江', skin: '#d9a77a', hat: 'cap', hatColor: '#1d1a18', beard: 'mustache', robe: '#7a2a2a', trim: '#e8c86a', armor: false, weapon: 'sword' },
  wusong: { name: 'Wu Song', zh: '武松', skin: '#e2b48a', hat: 'headband', hatColor: '#1d1a18', beard: 'none', robe: '#3a3a44', trim: '#d9a845', armor: false, weapon: 'blade' },
  luzhishen: { name: 'Lu Zhishen', zh: '鲁智深', skin: '#e6b88e', hat: 'bald', hatColor: '#e6b88e', beard: 'bristly', robe: '#c9772b', trim: '#7a3b1a', armor: false, weapon: 'monkspade' },
  linchong: { name: 'Lin Chong', zh: '林冲', skin: SKIN, hat: 'helmet', hatColor: '#3a3a44', plume: '#2e5a7d', beard: 'goatee', robe: '#2e5a7d', trim: '#cfd6dc', armor: true, weapon: 'spear' },
  likui: { name: 'Li Kui', zh: '李逵', skin: '#7a5236', hat: 'headband', hatColor: '#1d1a18', beard: 'bristly', robe: '#2b2b2b', trim: '#b23a3a', armor: false, weapon: 'axes' },
  wuyong: { name: 'Wu Yong', zh: '吴用', skin: SKIN, hat: 'scholar', hatColor: '#1d3a2a', beard: 'goatee', robe: '#e9e4d4', trim: '#2e7d4f', armor: false, weapon: 'fan' },
  husanniang: { name: 'Hu Sanniang', zh: '扈三娘', skin: '#f8dcc0', hat: 'bun', hatColor: '#1d1a18', beard: 'none', robe: '#d9534f', trim: '#f2c14e', armor: true, weapon: 'swords' },
  yanqing: { name: 'Yan Qing', zh: '燕青', skin: '#f6d2ae', hat: 'cap', hatColor: '#2e5a7d', beard: 'none', robe: '#5b8fb5', trim: '#f1ede2', armor: false, weapon: 'flute' },
  huarong: { name: 'Hua Rong', zh: '花荣', skin: SKIN, hat: 'helmet', hatColor: '#e9eef2', plume: '#f29bb2', beard: 'none', robe: '#e9eef2', trim: '#7fa7c9', armor: true, weapon: 'bow' },
  gongsunsheng: { name: 'Gongsun Sheng', zh: '公孙胜', skin: SKIN, hat: 'scholar', hatColor: '#3b2a4a', beard: 'long', robe: '#4b3260', trim: '#e8c86a', armor: false, weapon: 'sword' },
  sunerniang: { name: 'Sun Erniang', zh: '孙二娘', skin: '#f2cfa8', hat: 'bun', hatColor: '#1d1a18', beard: 'none', robe: '#8a3b5a', trim: '#f2c14e', armor: false, weapon: 'saber' },
  // Dream of the Red Chamber: the young people of the Jia mansion and Grandmother Liu, with maids as bots.
  baoyu: { name: 'Jia Baoyu', zh: '贾宝玉', skin: '#f8dcc0', hat: 'goldcrown', hatColor: '#d4a537', flower: '#d62f3a', beard: 'none', robe: '#c8443a', trim: '#e8c86a', armor: false, weapon: 'jade' },
  daiyu: { name: 'Lin Daiyu', zh: '林黛玉', skin: '#fbe6d4', hat: 'updo', hatColor: BLACK, flower: '#f29bb2', beard: 'none', robe: '#9fc3a8', trim: '#f1ede2', armor: false, weapon: 'hoe' },
  baochai: { name: 'Xue Baochai', zh: '薛宝钗', skin: '#f8dcc0', hat: 'updo', hatColor: BLACK, flower: '#d4a537', beard: 'none', robe: '#f2d98b', trim: '#c9a227', armor: false, weapon: 'roundfan' },
  xifeng: { name: 'Wang Xifeng', zh: '王熙凤', skin: '#f8dcc0', hat: 'phoenix', hatColor: BLACK, flower: '#d4a537', beard: 'none', robe: '#b2312f', trim: '#e8c86a', armor: false, weapon: 'abacus' },
  liulaolao: { name: 'Grandma Liu', zh: '刘姥姥', skin: '#e6bf98', hat: 'kerchief', hatColor: '#4a6b8a', beard: 'none', robe: '#8a6d4a', trim: '#d9c08a', armor: false, weapon: 'basket' },
  xiangyun: { name: 'Shi Xiangyun', zh: '史湘云', skin: '#f8dcc0', hat: 'updo', hatColor: BLACK, flower: '#e86a92', beard: 'none', robe: '#e58aa8', trim: '#fff0f4', armor: false, weapon: 'peony' },
  tanchun: { name: 'Jia Tanchun', zh: '贾探春', skin: '#f8dcc0', hat: 'updo', hatColor: BLACK, flower: '#f2c14e', beard: 'none', robe: '#d98c3a', trim: '#fbe9c8', armor: false, weapon: 'kite' },
  qingwen: { name: 'Qingwen', zh: '晴雯', skin: '#f8dcc0', hat: 'bun', hatColor: BLACK, flower: '#7fa7c9', beard: 'none', robe: '#5b8fb5', trim: '#f1ede2', armor: false, weapon: 'fan' },
  xiren: { name: 'Xiren', zh: '袭人', skin: '#f2cfa8', hat: 'bun', hatColor: BLACK, flower: '#f29bb2', beard: 'none', robe: '#c98aa8', trim: '#f6e3ec', armor: false, weapon: 'teapot' },
  pinger: { name: 'Ping\'er', zh: '平儿', skin: '#f8dcc0', hat: 'bun', hatColor: BLACK, flower: '#f2c14e', beard: 'none', robe: '#6b9a6a', trim: '#eef3e6', armor: false, weapon: 'scroll' },
  zijuan: { name: 'Zijuan', zh: '紫鹃', skin: '#f8dcc0', hat: 'bun', hatColor: BLACK, flower: '#b9a6d1', beard: 'none', robe: '#7d5a9a', trim: '#ece4f4', armor: false, weapon: 'flute' },
  // Journey to the West: the pilgrim monk, his disciples and the white dragon horse, with demon kings as bots.
  tangseng: { name: 'Tang Sanzang', zh: '唐僧', skin: '#f8dcc0', hat: 'vairocana', hatColor: '#d4a537', beard: 'none', robe: '#b8352f', trim: '#e8c86a', armor: false, weapon: 'ringstaff', beads: true },
  wukong: { name: 'Sun Wukong', zh: '孙悟空', skin: '#f2d2a6', face: 'monkey', hat: 'circlet', hatColor: '#d4a537', beard: 'none', robe: '#d9a845', trim: '#b8352f', armor: false, weapon: 'goldstaff' },
  bajie: { name: 'Zhu Bajie', zh: '猪八戒', skin: '#f4b8c0', face: 'pig', hat: 'pigears', hatColor: '#f4b8c0', beard: 'none', robe: '#2b2b33', trim: '#d4a537', armor: false, weapon: 'rake' },
  shaseng: { name: 'Sha Wujing', zh: '沙僧', skin: '#9fb4c8', hat: 'bald', hatColor: '#9fb4c8', beard: 'redBristly', robe: '#4a6b8a', trim: '#d4a537', armor: false, weapon: 'monkspade', beads: true },
  longma: { name: 'White Dragon Horse', zh: '白龙马', skin: '#f4f6f8', face: 'dragon', hat: 'dragonhorns', hatColor: '#d4a537', beard: 'none', robe: '#e9eef2', trim: '#7fa7c9', armor: false, weapon: 'pearl' },
  guanyin: { name: 'Guanyin', zh: '观音', skin: '#fbe6d4', hat: 'veil', hatColor: '#fbfaf6', beard: 'none', robe: '#f1ede2', trim: '#7fa7c9', armor: false, weapon: 'vase' },
  honghaier: { name: 'Red Boy', zh: '红孩儿', skin: '#f8d0b0', hat: 'tufts', hatColor: BLACK, beard: 'none', robe: '#d62f3a', trim: '#f2c14e', armor: false, weapon: 'firespear' },
  niumowang: { name: 'Bull Demon King', zh: '牛魔王', skin: '#8a5a3a', face: 'bull', hat: 'bullhorns', hatColor: '#e9e0c8', beard: 'none', robe: '#2b2b33', trim: '#b8352f', armor: true, weapon: 'halberd' },
  tieshan: { name: 'Princess Iron Fan', zh: '铁扇公主', skin: '#f8dcc0', hat: 'updo', hatColor: BLACK, flower: '#d62f3a', beard: 'none', robe: '#3d5a40', trim: '#e8c86a', armor: false, weapon: 'palmfan' },
  jinjiao: { name: 'Golden Horn King', zh: '金角大王', skin: '#c9d4a8', hat: 'goldhorn', hatColor: '#d4a537', beard: 'bristly', robe: '#6b4a8a', trim: '#d4a537', armor: true, weapon: 'gourd' },
  baigujing: { name: 'White Bone Lady', zh: '白骨精', skin: '#eef0f2', hat: 'updo', hatColor: '#e9eef2', flower: '#b9a6d1', beard: 'none', robe: '#f4f6f8', trim: '#9aa3ab', armor: false, weapon: 'sword' },
  zhongshizhong: { name: 'Zhong Shizhong', zh: '种师中', skin: '#e6bf98', hat: 'helmet', hatColor: '#e9eef2', plume: '#d62f3a', beard: 'whiteLong', robe: '#6b4a2b', trim: '#d9c08a', armor: true, weapon: 'bow' },
};

export type HeroWorld = Exclude<WorldId, 'classic'>;

const FIGURE_HERO: Record<HeroWorld, Record<Exclude<Figure, 'robot'>, HeroId>> = {
  threekingdoms: { bear: 'liubei', fox: 'guanyu', frog: 'zhangfei', bunny: 'zhuge', panda: 'caocao', cat: 'zhaoyun', owl: 'sunquan' },
  squad: { bear: 'captain', fox: 'sniper', frog: 'engineer', bunny: 'radioman', panda: 'medic', cat: 'yuefei', owl: 'liqingzhao' },
  watermargin: { bear: 'songjiang', fox: 'wusong', frog: 'luzhishen', bunny: 'wuyong', panda: 'likui', cat: 'linchong', owl: 'husanniang' },
  redchamber: { bear: 'baoyu', fox: 'daiyu', frog: 'baochai', bunny: 'xifeng', panda: 'liulaolao', cat: 'xiangyun', owl: 'tanchun' },
  journeywest: { bear: 'tangseng', fox: 'wukong', frog: 'bajie', bunny: 'shaseng', panda: 'longma', cat: 'guanyin', owl: 'honghaier' },
};
/** Bots, by seat. */
const BOT_HEROES: Record<HeroWorld, HeroId[]> = {
  threekingdoms: ['lubu', 'zhouyu', 'simayi', 'huangzhong'],
  squad: ['diqing', 'hanshizhong', 'lianghongyu', 'zhongshizhong'],
  watermargin: ['yanqing', 'huarong', 'gongsunsheng', 'sunerniang'],
  redchamber: ['qingwen', 'xiren', 'pinger', 'zijuan'],
  journeywest: ['niumowang', 'tieshan', 'jinjiao', 'baigujing'],
};

/** The two joker faces of each world: the big (red) joker and the small (black) one. */
export const JOKER_HEROES: Record<HeroWorld, [HeroId, HeroId]> = {
  threekingdoms: ['guanyu', 'caocao'],
  squad: ['captain', 'sniper'],
  watermargin: ['wusong', 'likui'],
  redchamber: ['baoyu', 'daiyu'],
  journeywest: ['wukong', 'bajie'],
};

/** The heroes who are women; everyone else speaks with a man's voice. */
export const FEMALE_HEROES: ReadonlySet<HeroId> = new Set<HeroId>([
  'liqingzhao', 'lianghongyu', 'husanniang', 'sunerniang', 'daiyu', 'baochai', 'xifeng', 'liulaolao', 'xiangyun',
  'tanchun', 'qingwen', 'xiren', 'pinger', 'zijuan', 'guanyin', 'tieshan', 'baigujing',
]);

export function heroFor(figure: Figure, tint?: number, world: HeroWorld = 'threekingdoms'): HeroId {
  const bots = BOT_HEROES[world];
  return figure === 'robot' ? bots[(tint ?? 0) % bots.length]! : FIGURE_HERO[world][figure];
}

