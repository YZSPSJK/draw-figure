// 150 curated game lines split by trigger lifecycle:
// - LEVEL_FAIL_TAUNTS (85 lines): classic memes (1-25), racing/drift (26-45),
//   short sharp roasts (46-70), passive-aggressive / warm knives (86-100)
// - LOTTERY_TAUNTS (15 lines): cyber / gacha / arcade non-rare roasts (71-85)
// - LEVEL_WIN_TAUNTS (40 lines): classic victory memes (1-20), racing/triumph (31-50)
// - LOTTERY_WIN_TAUNTS (10 lines): gacha lucky-draw / SSR hype lines (21-30)

export const LEVEL_FAIL_TAUNTS = [
  // 一、经典游戏梗 & 致敬向（1–25）
  { id: 1, tone: 'classic', ref: '贪吃蛇', text: '你不是吃饱了，你是把自己撑死了。' },
  { id: 2, tone: 'classic', ref: '马力欧', text: '公主在别的城堡，但你的操作已经进棺材了。' },
  { id: 3, tone: 'classic', ref: '黑魂', text: 'YOU DIED——而且死得很有创意。' },
  { id: 4, tone: 'classic', ref: 'GTA', text: 'WASTED。路人表示刚才那波看乐了。' },
  { id: 5, tone: 'classic', ref: '街霸', text: 'K.O.！连投币都救不了这局。' },
  { id: 6, tone: 'classic', ref: 'CS', text: 'Terrorists Win. 拆包？你连门都没摸到。' },
  { id: 7, tone: 'classic', ref: '英雄联盟', text: 'Defeat。对面甚至没出全力，建议查查战绩。' },
  { id: 8, tone: 'classic', ref: 'Dota', text: 'Dire Victory. 泉水指挥官已上线。' },
  { id: 9, tone: 'classic', ref: '守望先锋', text: 'Defeat. 锅给谁？给你的走位。' },
  { id: 10, tone: 'classic', ref: '传送门', text: '蛋糕是个谎言，你的操作也是。' },
  { id: 11, tone: 'classic', ref: 'Undertale', text: '……但你没能决意活下来。' },
  { id: 12, tone: 'classic', ref: 'Cuphead', text: 'Knockout! 你的血条比脆皮饼干还薄。' },
  { id: 13, tone: 'classic', ref: '只狼', text: '死。而且死得毫不拖泥带水。' },
  { id: 14, tone: 'classic', ref: '合金弹头', text: 'Mission Failed. 别急着续币，先歇口气。' },
  { id: 15, tone: 'classic', ref: '魂斗罗', text: '30 条命也经不起你这么送。' },
  { id: 16, tone: 'classic', ref: '吃豆人', text: '你不是在吃豆，你是在给幽灵送外卖。' },
  { id: 17, tone: 'classic', ref: '俄罗斯方块', text: '方块叠成了通天塔，可惜没消掉一行。' },
  { id: 18, tone: 'classic', ref: 'Flappy Bird', text: '就差一点点……其实差得远了。' },
  { id: 19, tone: 'classic', ref: 'Among Us', text: 'Defeat. 冒充者根本不用演，你自己就淘汰了自己。' },
  { id: 20, tone: 'classic', ref: 'Minecraft', text: '你掉进了虚空，顺便带走了大家的期待。' },
  { id: 21, tone: 'classic', ref: '艾尔登法环', text: '前方有强敌，但你连门缝都没看清。' },
  { id: 22, tone: 'classic', ref: '怪物猎人', text: '猫车出动！艾露猫已经习惯捡你了。' },
  { id: 23, tone: 'classic', ref: '索尼克', text: '没环了，也没面子了。' },
  { id: 24, tone: 'classic', ref: '生化危机', text: 'You are dead. 丧尸都犹豫要不要下口。' },
  { id: 25, tone: 'classic', ref: '塞尔达', text: '这不是勇者的试炼，这是喜剧专场。' },

  // 二、竞速 / 漂移 / 车库向（26–45）
  { id: 26, tone: 'racing', text: '漂移漂出了银河系，可惜赛道还在地球。' },
  { id: 27, tone: 'racing', text: '刹车踩穿了底板，弯道还是没过去。' },
  { id: 28, tone: 'racing', text: '氮气烧得挺响，车头指着空气。' },
  { id: 29, tone: 'racing', text: '轮胎抓地力为零，全靠信念在摩擦。' },
  { id: 30, tone: 'racing', text: '别怪车厂调校，这车出厂时没算过你的手速。' },
  { id: 31, tone: 'racing', text: '刚刚那个弯，护栏替你承受了太多。' },
  { id: 32, tone: 'racing', text: '幽灵车都看傻了：这路线我真学不来。' },
  { id: 33, tone: 'racing', text: '尾灯很帅，可惜只有对手能看见。' },
  { id: 34, tone: 'racing', text: '撞墙算什么战术？叫“物理减速”。' },
  { id: 35, tone: 'racing', text: '起步像火箭，过弯像陨石。' },
  { id: 36, tone: 'racing', text: '沙地没陷进去，你的心态先陷进去了。' },
  { id: 37, tone: 'racing', text: '恭喜解锁成就：反向领跑。' },
  { id: 38, tone: 'racing', text: '导航：前方 50 米请掉头。你：直接飞过去。' },
  { id: 39, tone: 'racing', text: '机械师连夜改图纸：把方向盘焊死吧。' },
  { id: 40, tone: 'racing', text: '空气动力学：我尽力了，但驾驶员不配合。' },
  { id: 41, tone: 'racing', text: '别人的压弯叫帅，你的压弯叫躺平。' },
  { id: 42, tone: 'racing', text: '连续三次同款翻车，建议申请吉尼斯。' },
  { id: 43, tone: 'racing', text: '终点线在招手，但你选择了原地结拜。' },
  { id: 44, tone: 'racing', text: '氮气加速没问题，问题是你按错键了。' },
  { id: 45, tone: 'racing', text: '车损 100%，颜面 -999%。' },

  // 三、毒舌短句 & 结算弹窗向（46–70）
  { id: 46, tone: 'roast', text: '菜得很有节奏感。' },
  { id: 47, tone: 'roast', text: '这一局，输得相当丝滑。' },
  { id: 48, tone: 'roast', text: '建议把“重试”改成“反思”。' },
  { id: 49, tone: 'roast', text: '血压拉满，胜率为零。' },
  { id: 50, tone: 'roast', text: '优雅，太优雅地暴毙了。' },
  { id: 51, tone: 'roast', text: '系统正在怀疑你是不是在演。' },
  { id: 52, tone: 'roast', text: '别气馁，下次还能输得更快。' },
  { id: 53, tone: 'roast', text: '你的操作，打破了物理与常识。' },
  { id: 54, tone: 'roast', text: '离胜利只差一个你。' },
  { id: 55, tone: 'roast', text: '这波属于反向 CARRY。' },
  { id: 56, tone: 'roast', text: '复活币：我建议你省着点。' },
  { id: 57, tone: 'roast', text: '屏幕都替你捏了一把汗，结果还是碎了。' },
  { id: 58, tone: 'roast', text: '恭喜，成功避开了所有正确选项。' },
  { id: 59, tone: 'roast', text: '刚才那一下，连 AI 都算不出来。' },
  { id: 60, tone: 'roast', text: '战术性撤退？不，是战略性躺倒。' },
  { id: 61, tone: 'roast', text: '数值没问题，手感也没问题，人有点问题。' },
  { id: 62, tone: 'roast', text: '你的反应速度，适合玩回合制看戏。' },
  { id: 63, tone: 'roast', text: '结算画面：沉默是最好的嘲讽。' },
  { id: 64, tone: 'roast', text: '这一套连招，打出了“再见”二字。' },
  { id: 65, tone: 'roast', text: '别骂队友了，今天没有队友。' },
  { id: 66, tone: 'roast', text: '输得如此彻底，也算一种天赋。' },
  { id: 67, tone: 'roast', text: '进度条走到 99%，然后给你讲了个笑话。' },
  { id: 68, tone: 'roast', text: '看来今天水逆的不只是运气。' },
  { id: 69, tone: 'roast', text: '建议开启“自动托管”，虽然也不一定赢。' },
  { id: 70, tone: 'roast', text: '失败并不可怕，可怕的是重来一遍还一样。' },

  // 五、阴阳怪气 & 暖心刀子向（86–100）
  { id: 86, tone: 'knife', text: '没关系，重在参与，虽然参与感也很弱。' },
  { id: 87, tone: 'knife', text: '这一把当给新手村做贡献了。' },
  { id: 88, tone: 'knife', text: '你的勇气可嘉，但活路为零。' },
  { id: 89, tone: 'knife', text: '差一点就赢了，只差几百个操作。' },
  { id: 90, tone: 'knife', text: '感谢你为本局贡献了精彩集锦。' },
  { id: 91, tone: 'knife', text: '别灰心，至少你死得很标准。' },
  { id: 92, tone: 'knife', text: '看来这关的设计师很了解你。' },
  { id: 93, tone: 'knife', text: '输赢乃兵家常事，但你这属于投降。' },
  { id: 94, tone: 'knife', text: '稳住，我们能赢——下辈子。' },
  { id: 95, tone: 'knife', text: '已经帮你把“再来一局”擦亮了。' },
  { id: 96, tone: 'knife', text: '这一刻，时间仿佛为你静止，然后嘲笑了你。' },
  { id: 97, tone: 'knife', text: '你的坚持，感动了所有看戏的 NPC。' },
  { id: 98, tone: 'knife', text: '胜败兵家常事，菜是原罪。' },
  { id: 99, tone: 'knife', text: '关掉游戏吧，外面风挺大的。' },
  { id: 100, tone: 'knife', text: '好了，笑完了，现在可以点“重新开始”了。' },
];

// 四、赛博 / 抽卡 / 街机整活向（71–85）
export const LOTTERY_TAUNTS = [
  { id: 71, tone: 'gacha', text: '概率学再次向你证明：非酋不是玄学。' },
  { id: 72, tone: 'gacha', text: '金光没来，黑屏先到了。' },
  { id: 73, tone: 'gacha', text: '机台已进入节能模式：反正你也打不穿。' },
  { id: 74, tone: 'gacha', text: '算力已耗尽，建议给大脑充个电。' },
  { id: 75, tone: 'gacha', text: '信号丢失，就像你刚才的走位。' },
  { id: 76, tone: 'gacha', text: '检测到异常操作，已自动判定为整活。' },
  { id: 77, tone: 'gacha', text: '投币口表示：下次能不能换个人？' },
  { id: 78, tone: 'gacha', text: '保底还有 90 抽，心态已经 0 血。' },
  { id: 79, tone: 'gacha', text: '霓虹灯闪得再亮，也照不亮这局结算。' },
  { id: 80, tone: 'gacha', text: '欢迎来到赛博殡仪馆，本次服务免费。' },
  { id: 81, tone: 'gacha', text: '帧率很稳，但你的脑子掉帧了。' },
  { id: 82, tone: 'gacha', text: '触发隐藏结局：原地爆炸。' },
  { id: 83, tone: 'gacha', text: '电量 1%，操作 -100%。' },
  { id: 84, tone: 'gacha', text: '随机数生成器笑出了声。' },
  { id: 85, tone: 'gacha', text: '结算校验通过：确认是真菜。' },
];

// 胜利文案：一、经典游戏梗 & 致敬向（1–20）+ 三、竞速 / 爽感 / 嚣张吐槽向（31–50）
export const LEVEL_WIN_TAUNTS = [
  // 一、经典游戏梗 & 致敬向（1–20）
  { id: 101, tone: 'classic', ref: '马力欧', text: 'THANK YOU MARIO! 这次公主真的在城堡里等你了。' },
  { id: 102, tone: 'classic', ref: '黑魂', text: 'VICTORY ACHIEVED——传火成功，顺便把对面也烧了。' },
  { id: 103, tone: 'classic', ref: 'GTA', text: 'MISSION PASSED! RESPECT +999。' },
  { id: 104, tone: 'classic', ref: '街霸', text: 'PERFECT! 连对手的血条都没来得及反应。' },
  { id: 105, tone: 'classic', ref: 'CS', text: 'Counter-Terrorists Win. 残局一打五，全场鸦雀无声。' },
  { id: 106, tone: 'classic', ref: '英雄联盟', text: 'Victory！水晶炸了，对面已经在找战犯了。' },
  { id: 107, tone: 'classic', ref: 'Dota', text: 'Radiant Victory. 恭喜你，成功把对面打成了人机。' },
  { id: 108, tone: 'classic', ref: '守望先锋', text: 'Play of the Game！全场最佳，不接受反驳。' },
  { id: 109, tone: 'classic', ref: '传送门', text: '测试完成！这次蛋糕是真的。' },
  { id: 110, tone: 'classic', ref: '只狼', text: '忍杀！犹豫就会败北，而你快得像闪电。' },
  { id: 111, tone: 'classic', ref: '合金弹头', text: 'Mission Complete! 一币通关，街机厅老板脸都绿了。' },
  { id: 112, tone: 'classic', ref: '魂斗罗', text: '没用 30 条命秘籍，纯靠实力平推。' },
  { id: 113, tone: 'classic', ref: '吃豆人', text: '清场完毕，幽灵现在见了你绕道走。' },
  { id: 114, tone: 'classic', ref: '俄罗斯方块', text: '四连消！强迫症患者此刻原地升天。' },
  { id: 115, tone: 'classic', ref: 'Among Us', text: 'Victory！全票投出冒充者，侦探大师就是你。' },
  { id: 116, tone: 'classic', ref: 'Minecraft', text: '屠龙成功！末影龙掉了满地经验球。' },
  { id: 117, tone: 'classic', ref: '艾尔登法环', text: 'GOD SLAIN. 褪色者，请登上王座。' },
  { id: 118, tone: 'classic', ref: '怪物猎人', text: '目标讨伐成功！艾露猫已经准备好烤肉了。' },
  { id: 119, tone: 'classic', ref: '生化危机', text: 'Mission Accomplished. 这次连暴君都拦不住你。' },
  { id: 120, tone: 'classic', ref: '塞尔达', text: '你举起了大师之剑，并顺手敲碎了沿途所有罐子。' },

  // 三、竞速 / 爽感 / 嚣张吐槽向（31–50）
  { id: 131, tone: 'racing', text: '尾灯都没让对手看清，这就叫降维打击。' },
  { id: 132, tone: 'racing', text: '漂移轨迹帅到犯规，建议直接裱起来挂在车库里。' },
  { id: 133, tone: 'racing', text: '氮气还没烧完，终点线就已经在脚下了。' },
  { id: 134, tone: 'racing', text: '幽灵车表示：这把跟不上，我先回服务器歇着了。' },
  { id: 135, tone: 'racing', text: '恭喜解锁新成就：在沙地里开出了飞机的速度。' },
  { id: 136, tone: 'racing', text: '护栏今天失业了，因为你一次都没碰它。' },
  { id: 137, tone: 'racing', text: '起步领先，过弯扩大，冲线直接打卡下班。' },
  { id: 138, tone: 'racing', text: '这波操作，丝滑得像是开了物理外挂。' },
  { id: 139, tone: 'racing', text: '赢了，而且赢得毫无悬念，连系统都懒得做集锦了。' },
  { id: 140, tone: 'racing', text: '建议对面把“重试”改成“观摩学习”。' },
  { id: 141, tone: 'racing', text: '手速拉满，失误为零，这局可以写进教科书了。' },
  { id: 142, tone: 'racing', text: '裁判：吹哨结束吧，再打下去对面心态要崩了。' },
  { id: 143, tone: 'racing', text: '优雅，太优雅地拿下胜利了。' },
  { id: 144, tone: 'racing', text: '数值没碾压，全靠一手骚操作强行带飞。' },
  { id: 145, tone: 'racing', text: '刚才那波极限反杀，连 AI 都看懵了。' },
  { id: 146, tone: 'racing', text: '赢麻了，今天的风都在往你这边吹。' },
  { id: 147, tone: 'racing', text: '结算画面：请保持这个姿势，接受全服仰望。' },
  { id: 148, tone: 'racing', text: '毫无波澜，就像每天早上起来刷牙一样简单。' },
  { id: 149, tone: 'racing', text: '别问，问就是“基本操作，勿 6”。' },
  { id: 150, tone: 'racing', text: '好了，掌声停一下，要不要趁热打铁再来一局？' },
];

// 胜利文案：二、抽卡 / 欧皇 / 概率向（21–30）
export const LOTTERY_WIN_TAUNTS = [
  { id: 121, tone: 'gacha_win', text: '出金了！这波欧气，够你吹一整个版本。' },
  { id: 122, tone: 'gacha_win', text: '概率学宣布破产，今天规则由你来定。' },
  { id: 123, tone: 'gacha_win', text: '金光闪瞎屏幕，非酋在角落流下了羡慕的泪水。' },
  { id: 124, tone: 'gacha_win', text: '一发入魂！建议立刻去买张彩票，虽然可能用完运气了。' },
  { id: 125, tone: 'gacha_win', text: '什么叫保底？你的字典里只有“提前出货”。' },
  { id: 126, tone: 'gacha_win', text: '随机数生成器：别打了别打了，给你发 SSR 还不行吗！' },
  { id: 127, tone: 'gacha_win', text: '欧皇驾到，全场自动静音 3 秒以示敬意。' },
  { id: 128, tone: 'gacha_win', text: '十连双黄蛋，系统正在紧急核查你是不是内部人员。' },
  { id: 129, tone: 'gacha_win', text: '霓虹灯为你狂闪，这一抽直接赢麻了。' },
  { id: 130, tone: 'gacha_win', text: '恭喜！你成功打破了“下次一定”的魔咒。' },
];

// Non-repeating Fisher-Yates shuffle bag so consecutive plays never repeat the same roast
function createShuffleBag(pool) {
  let bag = [];
  let lastId = -1;

  function refill() {
    bag = pool.slice();
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = bag[i];
      bag[i] = bag[j];
      bag[j] = tmp;
    }
    // Avoid immediate repeat across bag boundary
    if (bag.length > 1 && bag[bag.length - 1].id === lastId) {
      const tmp = bag[bag.length - 1];
      bag[bag.length - 1] = bag[0];
      bag[0] = tmp;
    }
  }

  return function next() {
    if (bag.length === 0) refill();
    const item = bag.pop();
    lastId = item.id;
    return item;
  };
}

export const pickLevelFailTaunt = createShuffleBag(LEVEL_FAIL_TAUNTS);
export const pickLevelWinTaunt = createShuffleBag(LEVEL_WIN_TAUNTS);
export const pickLotteryTaunt = createShuffleBag(LOTTERY_TAUNTS);
export const pickLotteryWinTaunt = createShuffleBag(LOTTERY_WIN_TAUNTS);
