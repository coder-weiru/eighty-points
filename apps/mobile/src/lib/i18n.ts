/**
 * English and Chinese. The app writes its text in English; `translate` turns a finished English line into
 * Chinese. A key may hold {placeholders}, so a line built with names and numbers still matches, and each
 * value caught by a placeholder is translated too when it is a known word (a figure, a hero, a suit).
 * Anything without an entry stays in English. Pure, so it can be tested.
 */
import { HEROES } from '../components/heroCast';

export type Lang = 'en' | 'zh';
export const LANGS: { id: Lang; name: string }[] = [
  { id: 'en', name: 'English' },
  { id: 'zh', name: '中文' },
];
export const isLang = (v: unknown): v is Lang => v === 'en' || v === 'zh';

const ZH: Record<string, string> = {
  // Home
  '80 Points': '八十分',
  'The card game for four friends, two teams and one King suit.': '四个朋友、两支队伍、一门主牌的纸牌游戏。',
  'Merry Christmas! ': '圣诞快乐！',
  World: '世界',
  Theme: '主题',
  Language: '语言',
  Classic: '经典',
  'Three Kingdoms': '三国',
  'Time-Travel Squad': '穿越小队',
  'Water Margin': '水浒',
  Everyday: '日常',
  Christmas: '圣诞',
  'Auto ({theme})': '自动（{theme}）',
  'World: {world}. Theme: {theme}. Change': '世界：{world}。主题：{theme}。更改',
  'The world sets who sits at the table. The theme decorates any world. Auto turns on Christmas from Dec 1 to Jan 6. More worlds are coming.':
    '世界决定谁坐在牌桌旁，主题装点任何世界。自动模式在12月1日到1月6日开启圣诞主题。更多世界即将推出。',
  'The world sets who sits at the table. The theme decorates any world. Auto turns on Christmas from Dec 1 to Jan 6. Tables you open use these; at a table, everyone sees the world and theme its creator picked.':
    '世界决定谁坐在牌桌旁，主题装点任何世界。自动模式在12月1日到1月6日开启圣诞主题。你开的新桌会用这里的选择；在牌桌上，大家看到的都是开桌人选的世界和主题。',
  'Everyone at this table sees the same world and theme, so names match on every phone. Language is your own.':
    '这桌所有人看到同样的世界和主题，每部手机上的名字都对得上。语言由你自己选。',
  'Only the table creator can change these.': '只有开桌的人可以修改这些。',
  Done: '完成',
  'Your name': '你的名字',
  'Your name (optional: {examples}…)': '你的名字（可选：{examples}…）',
  "Leave it empty to go by your figure's name. You can change it later in the lobby.": '留空则使用人物的名字。之后可以在大厅里修改。',
  'Creating…': '创建中…',
  'New table': '开新桌',
  'Have a code?': '有桌号？',
  Join: '加入',
  'Your tables': '你的牌桌',
  Delete: '删除',
  'as {name}': '以{name}身份',
  'Delete table': '删除牌桌',
  Cancel: '取消',
  'Delete table {code}': '删除牌桌{code}',
  'Delete table {a} {b} and its history for everyone?': '删除牌桌{a} {b}及其记录？所有人都将看不到它。',
  'Only the table creator can delete it, once the game is over or after a day with no moves.': '只有开桌的人可以删除，并且要等这局结束，或者一天没有人出牌。',
  'Could not delete this table.': '无法删除这张牌桌。',
  History: '历史',
  'Resume table {code}': '回到牌桌 {code}',
  'Resume table {code} as {name}': '以 {name} 回到牌桌 {code}',
  'History of table {code}': '牌桌 {code} 的历史',
  'Table codes have 6 characters.': '桌号是6个字符。',
  'Could not create a table. Check your connection and try again.': '无法开桌。请检查网络后重试。',
  'Could not reach the server.': '无法连接服务器。',
  'Bear, Fox': '熊、狐狸',
  'Liu Bei, Guan Yu': '刘备、关羽',
  'Captain, Sniper': '郑北辰、苏一枪',
  'Song Jiang, Wu Song': '宋江、武松',
  // Joining
  'Could not join this table.': '无法加入这张牌桌。',
  Home: '首页',
  'Connecting…': '连接中…',
  'Reconnecting…': '重新连接中…',
  'Play in the browser': '在浏览器里玩',
  // Lobby
  'TABLE CODE': '桌号',
  'Table code {code}': '桌号 {code}',
  'Everyone is here': '人齐了',
  'Waiting for {n} more': '还差 {n} 人',
  'Seat {n}, {name}': '{n}号座，{name}',
  'Seat {n}, empty. Tap to sit here.': '{n}号座，空。点这里坐下。',
  'Seat {n}': '{n}号座',
  Empty: '空位',
  'Your partner sits across from you.': '你的搭档坐在你对面。',
  Save: '保存',
  'Pick your figure': '选择你的人物',
  '{name}, taken by {owner}': '{name}，{owner} 已选',
  'Link copied': '链接已复制',
  'Invite friends': '邀请朋友',
  'Copy invite link': '复制邀请链接',
  'Join my 80 Points table! Code {code}': '来我的八十分牌桌吧！桌号 {code}',
  'Swap seats': '换座位',
  'Left ↔ Across': '左 ↔ 对面',
  'Right ↔ Across': '右 ↔ 对面',
  Settings: '设置',
  'Game settings': '牌局设置',
  'Warnings per hand': '每局警告次数',
  'How many failed throws a team may make in one hand. A team that goes over it loses the hand, unless the other team forgives it. Applies to every hand at this table.':
    '一局中一队可以甩牌失败的次数。超过就输掉这一局，除非对方原谅。适用于本桌每一局。',
  'Only the table creator can change this.': '只有开桌的人可以修改。',
  'Fill {n} empty seat with bots': '用机器人补满 {n} 个空位',
  'Fill {n} empty seats with bots': '用机器人补满 {n} 个空位',
  'Remove bots': '移除机器人',
  'Start game': '开始游戏',
  'Waiting for 4 players': '等待4位玩家',
  'Waiting for {name} to start.': '等待 {name} 开始。',
  'Tap your name to change it. Clear it to go back to {name}.': '点名字可以修改。清空则恢复为 {name}。',
  // Game
  'Paused by the table creator.': '开桌的人暂停了游戏。',
  Pause: '暂停',
  Resume: '继续',
  Declare: '亮主',
  'Pair to overturn': '一对反主',
  Strengthen: '加固',
  'Let it go': '放弃',
  Pass: '不要',
  'Bury {n}/8': '扣底 {n}/8',
  'Bury {n}/8 · {p} pts': '扣底 {n}/8 · {p}分',
  Play: '出牌',
  Forgive: '原谅',
  'Take the win': '判胜',
  'Rebel (redeal)': '造反（重发）',
  'Next hand': '下一局',
  'Buried points count double or more if the other team wins the last trick.': '如果对方赢了最后一轮，底牌里的分会翻倍或更多。',
  host: '庄',
  KING: '主',
  'Playing {level}, King suit {suit}': '打{level}，主牌{suit}',
  'No King suit yet': '还没有主',
  You: '你',
  'Points won by the other side: {n}': '对方得分：{n}',
  '{n} cards left to draw': '还剩 {n} 张牌',
  '{name} takes the bottom': '{name} 拿底牌',
  'All cards drawn': '牌已摸完',
  '{name} took the trick': '{name} 赢了这一轮',
  'Your team won the game!': '你们队赢了整场比赛！',
  'Your team won the game': '你们队赢了整场比赛',
  'The other team won the game.': '对方队赢了整场比赛。',
  'The other team won the game': '对方队赢了整场比赛',
  'Hand over.': '本局结束。',
  'Their points': '他们的分',
  'Our points': '我们的分',
  Us: '我们',
  Them: '他们',
  'Includes the bottom: {p} × {m}. ': '含底牌：{p} × {m}。',
  'Levels +{n}. ': '升 {n} 级。',
  'Dragged down. ': '被拉下来了。',
  'Next host: {name}.': '下一庄：{name}。',
  'The bottom': '底牌',
  'Hand lost on a warning': '因警告输掉本局',
  'Your team keeps the table': '你们队守庄',
  'The other team takes the table': '对方队上台',
  'The other team keeps the table': '对方队守庄',
  'Your team takes the table': '你们队上台',
  '{name} wants to overturn your call.': '{name} 想反你的主。',
  'Waiting for {name} to answer an overturn.': '等待 {name} 回应反主。',
  'You can call! Tap Declare. ({n}/100)': '你可以亮主！点「亮主」。（{n}/100）',
  'You can call! Tap Pair to overturn. ({n}/100)': '你可以反主！点「一对反主」。（{n}/100）',
  'Drawing… {n}/100': '摸牌中… {n}/100',
  'Last call: declare or pass.': '最后机会：亮主或不要。',
  'Waiting for the last call.': '等待最后亮主。',
  'You took the 8 bottom cards (glowing). Pick any 8 cards to bury, then play.': '你拿了8张底牌（发光的）。选任意8张扣底，然后出牌。',
  '{name} took the 8 bottom cards and is burying 8.': '{name} 拿了8张底牌，正在扣底。',
  'The other team broke a rule. Forgive or take the win?': '对方犯规了。原谅还是判胜？',
  'Waiting for the other team to decide.': '等待对方决定。',
  'Your turn.': '轮到你了。',
  "{name}'s turn.": '轮到 {name}。',
  away: '离开',
  '{name}, host': '{name}，庄家',
  'Your hand, {n} cards': '你的手牌，{n} 张',
  // History
  '‹ Back': '‹ 返回',
  'Hand {n}': '第 {n} 局',
  'History · {code}': '历史 · {code}',
  Export: '导出',
  'No history here. Only players seated at this table can see it.': '这里没有历史。只有坐在这张牌桌的玩家可以查看。',
  'Could not reach the server. Check your connection and try again.': '无法连接服务器。请检查网络后重试。',
  'No hands finished yet. Each hand shows up here once it is scored.': '还没有打完的局。每局计分后会出现在这里。',
  'Replay hand {n}': '回放第 {n} 局',
  'Nobody called: the bottom set the King suit': '没人亮主：由底牌定主',
  'They finished with {n} points.': '他们最后得了 {n} 分。',
  'We finished with {n} points.': '我们最后得了 {n} 分。',
  'Trick {a} of {b} · {p} points to {who} · {have} {n}': '第 {a}/{b} 轮 · {who}得 {p} 分 · {have} {n}',
  'Trick {a} of {b} · no points · {have} {n}': '第 {a}/{b} 轮 · 没有分 · {have} {n}',
  us: '我们',
  them: '他们',
  'they have': '他们有',
  'we have': '我们有',
  'The call': '亮主',
  '« First': '« 第一',
  '‹ Prev': '‹ 上一步',
  'Next ›': '下一步 ›',
  'Last »': '最后 »',
  // Figures
  Bear: '熊', Fox: '狐狸', Frog: '青蛙', Bunny: '兔子', Panda: '熊猫', Cat: '猫', Owl: '猫头鹰', Robot: '机器人',
  'Your friend': '你的朋友',
  // Calls and nudges
  spades: '黑桃', hearts: '红桃', diamonds: '方块', clubs: '梅花', jokers: '王',
  'Overturn! A pair of {suit}!': '反主！一对{suit}！',
  'A pair of {suit}!': '一对{suit}！',
  'I call {suit}!': '我亮{suit}！',
  'Strengthen! {suit} stay!': '加固！{suit}不变！',
  'Wake up, {name}! Are you still playing?': '醒醒，{name}！你还在玩吗？',
  'Hello? Earth to {name}!': '喂？{name}，听到请回答！',
  'Yoo-hoo, {name}! Your turn, dude!': '哟呼，{name}！轮到你了，老兄！',
  '{name}, the cards will not play themselves!': '{name}，牌可不会自己出！',
  'Did {name} fall asleep? Somebody poke them!': '{name} 睡着了吗？谁戳一下！',
  'Any day now, {name}!': '{name}，快点吧！',
  'Tick tock, {name}! Santa is waiting!': '滴答滴答，{name}！圣诞老人在等你！',
  'Hey {name}, no napping by the fireplace!': '嘿 {name}，别在壁炉边打盹！',
  'Ho ho hold on, {name}, is it your turn?': '呵呵呵，{name}，是不是轮到你了？',
  '{speaker} grows impatient! Play your card, {name}!': '{speaker}等得不耐烦了！{name}，快出牌！',
  'The enemy is at the gates, {name}! Make your move!': '敌军兵临城下，{name}！快出招！',
  '{name}, even Zhuge Liang plans faster than this!': '{name}，诸葛亮定计都比你快！',
  'By the Peach Garden oath, {name}, play a card!': '以桃园结义之名，{name}，出牌吧！',
  '{name}, has your horse wandered off?': '{name}，你的马跑丢了吗？',
  '{speaker} to {name}, do you copy? Play your card, over!': '{speaker}呼叫{name}，收到请回答！出牌，完毕！',
  '{name}, the Jin cavalry will not wait for you!': '{name}，金兵可不会等你！',
  'Radio check, {name}! Are you still with us, or did you join the Song army?': '无线电检查，{name}！你还在吗，还是投了宋军？',
  '{name}, even the imperial exams were faster than this!': '{name}，科举考试都比你快！',
  '{speaker} here. {name}, we need that card before the year 1127!': '{speaker}报告。{name}，1127年之前得出牌啊！',
  '{name}, your tea has gone cold. Make your move!': '{name}，茶都凉了。快出牌！',
  '{speaker} slams the wine bowl! {name}, play your card!': '{speaker}一拍酒碗！{name}，快出牌！',
  '{name}, Wu Song beat a tiger faster than this!': '{name}，武松打虎都比你快！',
  'The 108 heroes are waiting, {name}!': '一百单八将都在等你，{name}！',
  '{name}, are you hiding in the reeds of Liangshan?': '{name}，你躲进梁山的芦苇荡了吗？',
  '{speaker} says: act for Heaven, {name}, and play!': '{speaker}说：替天行道，{name}，出牌！',
  '{name}, the wine is getting warm. Make your move!': '{name}，酒都温了。快出牌！',
  // Server and rule messages
  'It is not your turn.': '还没轮到你。',
  'A lead must be all one suit (or all King cards).': '首家出牌必须是同一花色（或都是主牌）。',
  'Bury exactly 8 cards.': '必须扣8张牌。',
  'Choose cards to play.': '请选择要出的牌。',
  'Declare with a card of the current level.': '用当前级的牌亮主。',
  'Declare with one or two cards.': '用一张或两张牌亮主。',
  'Jokers cannot declare.': '王不能亮主。',
  'Overturning needs a pair of level cards.': '反主需要一对级牌。',
  'Strengthen with the identical card.': '用一样的牌加固。',
  'That card is not in your hand.': '你手里没有这张牌。',
  'The King suit is set by a pair and cannot be overturned.': '主已经由一对定下，不能再反。',
  'The draw is over.': '摸牌已结束。',
  'The game is over.': '比赛已结束。',
  'Two cards must be identical.': '两张牌必须一样。',
  'You can only declare during the draw.': '只能在摸牌时亮主。',
  'You have already declared this hand.': '你这局已经亮过主了。',
  'You have already passed.': '你已经不要了。',
  'Paused.': '已暂停。',
  Pair: '一对',
  '{name} set the King suit with a pair': '{name} 用一对定了主',
  '{name} declared': '{name} 亮了主',
  you: '你',
  'the creator': '开桌的人',
  'Disconnected': '已断开',
  '{name} (you)': '{name}（你）',
  '{a} kept the host, up {n}': '{a}守庄，升 {n} 级',
  '{a} kept the host': '{a}守庄',
  '{a} took the host, up {n}': '{a}上台，升 {n} 级',
  '{a} took the host': '{a}上台',
  'Host {name} ({side}), called by {caller}.': '庄家 {name}（{side}），{caller} 亮主。',
  'Host {name} ({side}).': '庄家 {name}（{side}）。',
  'We took {n} points.': '我们得了 {n} 分。',
  'They took {n} points.': '他们得了 {n} 分。',
  '{name} called the King suit': '{name} 亮的主',
  'Host: {name}': '庄家：{name}',
  'The bottom ({p} points, × {m} to the other side)': '底牌（{p} 分，× {m} 给对方）',
  'The bottom ({p} points)': '底牌（{p} 分）',
  Auto: '自动',
  'your figure': '你的人物',
  Bolt: '闪电', Gizmo: '小器', Sprocket: '齿轮', Widget: '零件',
};

// Hero names from every world.
for (const h of Object.values(HEROES)) ZH[h.name] = h.zh;

type Pattern = { re: RegExp; names: string[]; zh: string };
const PATTERNS: Pattern[] = Object.entries(ZH)
  .filter(([k]) => k.includes('{'))
  .map(([k, zh]) => {
    const names: string[] = [];
    const src = k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{(\w+)\}/g, (_, n: string) => {
      names.push(n);
      return '(.+?)';
    });
    return { re: new RegExp(`^${src}$`), names, zh };
  })
  // Longer keys first, so "Bury {n}/8 · {p} pts" wins over "Bury {n}/8".
  .sort((a, b) => b.re.source.length - a.re.source.length);

/** The line in `lang`: Chinese when there is an entry for it, otherwise the English as given. */
export function translate(lang: Lang, text: string): string {
  if (lang === 'en' || !text) return text;
  const exact = ZH[text];
  if (exact !== undefined) return exact;
  for (const p of PATTERNS) {
    const m = p.re.exec(text);
    if (!m) continue;
    let out = p.zh;
    p.names.forEach((n, i) => {
      const v = m[i + 1]!;
      out = out.replace(`{${n}}`, ZH[v] ?? v);
    });
    return out;
  }
  return text;
}
