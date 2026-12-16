/** Who the heroes are, per world, and which figure or bot seat each one takes. No drawing here, so it can be tested. */
import type { Figure } from '@eighty-points/protocol';
import type { WorldId } from '../lib/themes';

export type HeroId =
  | 'liubei' | 'guanyu' | 'zhangfei' | 'zhuge' | 'caocao' | 'zhaoyun' | 'sunquan'
  | 'lubu' | 'zhouyu' | 'simayi' | 'huangzhong'
  | 'captain' | 'sniper' | 'engineer' | 'radioman' | 'medic' | 'yuefei' | 'liqingzhao'
  | 'diqing' | 'hanshizhong' | 'lianghongyu' | 'zhongshizhong'
  | 'songjiang' | 'wusong' | 'luzhishen' | 'linchong' | 'likui' | 'wuyong' | 'husanniang'
  | 'yanqing' | 'huarong' | 'gongsunsheng' | 'sunerniang';

export type Hat = 'crown' | 'scholar' | 'hood' | 'helmet' | 'pheasant' | 'headband' | 'cap' | 'beret' | 'ghillie' | 'combat' | 'headset' | 'medic' | 'bun' | 'bald';
export type Beard = 'none' | 'long' | 'bristly' | 'goatee' | 'mustache' | 'whiteLong' | 'purple' | 'stubble' | 'mask';
export type Weapon =
  | 'swords' | 'blade' | 'spear' | 'fan' | 'sword' | 'lance' | 'halberd' | 'bow' | 'flute' | 'scroll' | 'saber'
  | 'binoculars' | 'rifle' | 'wrench' | 'radio' | 'medkit' | 'brush' | 'drumsticks' | 'axes' | 'monkspade';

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
  zhongshizhong: { name: 'Zhong Shizhong', zh: '种师中', skin: '#e6bf98', hat: 'helmet', hatColor: '#e9eef2', plume: '#d62f3a', beard: 'whiteLong', robe: '#6b4a2b', trim: '#d9c08a', armor: true, weapon: 'bow' },
};

export type HeroWorld = Exclude<WorldId, 'classic'>;

const FIGURE_HERO: Record<HeroWorld, Record<Exclude<Figure, 'robot'>, HeroId>> = {
  threekingdoms: { bear: 'liubei', fox: 'guanyu', frog: 'zhangfei', bunny: 'zhuge', panda: 'caocao', cat: 'zhaoyun', owl: 'sunquan' },
  squad: { bear: 'captain', fox: 'sniper', frog: 'engineer', bunny: 'radioman', panda: 'medic', cat: 'yuefei', owl: 'liqingzhao' },
  watermargin: { bear: 'songjiang', fox: 'wusong', frog: 'luzhishen', bunny: 'wuyong', panda: 'likui', cat: 'linchong', owl: 'husanniang' },
};
/** Bots, by seat. */
const BOT_HEROES: Record<HeroWorld, HeroId[]> = {
  threekingdoms: ['lubu', 'zhouyu', 'simayi', 'huangzhong'],
  squad: ['diqing', 'hanshizhong', 'lianghongyu', 'zhongshizhong'],
  watermargin: ['yanqing', 'huarong', 'gongsunsheng', 'sunerniang'],
};

export function heroFor(figure: Figure, tint?: number, world: HeroWorld = 'threekingdoms'): HeroId {
  const bots = BOT_HEROES[world];
  return figure === 'robot' ? bots[(tint ?? 0) % bots.length]! : FIGURE_HERO[world][figure];
}

