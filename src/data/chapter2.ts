import { type Recipe } from "./recipes";

export const CHAPTER_TWO_INGREDIENTS = [
    "雞皮", "酸筍", "生薑", "牛肉", "八角", "粗鹽",
    "鮮靈果", "紅絲帕", "清露", "蜜棗", "青梅", "桂花蜜",
    "白魚", "蛋清", "青蔥"
];

export const CHAPTER_TWO_PREPS = ["撕絲備用", "切大塊", "完整摘取", "細切備料", "剁泥攪打"];
export const CHAPTER_TWO_COOKS = ["小火慢燉", "大鍋慢滷", "冷盤鮮食", "文火溫煮", "清湯微沸"];

export const CHAPTER_TWO_TITLE="第二章：名著雅集";
export const CHAPTER_TWO_FINISH_DESP="你已成功還原《水滸傳》、《西遊記》、《紅樓夢》、《儒林外史》共 5 道經典名菜！";


export const CHAPTER_TWO_RECIPES: Recipe[] = [
    {
        id: "suan-sun-ji-pi-soup",
        title: "酸筍雞皮湯",
        image: "", // 先留空字串，待補上插圖後再改為 import
        book: "紅樓夢",
        npcName: "晴雯",
        npcIntro: "小老闆，我們二爺剛挨了打，身上還疼著呢，特意叮囑要喝一碗清鮮解膩的熱湯，小掌櫃手腳麻利些！",
        price: 220,
        fameReward: 45,
        clues: [
            { text: "取上好老母雞之" },
            { text: "雞皮", hint: "不去肥膩之肉，專取滑嫩雞皮提鮮增香。" },
            { text: "，細細" },
            { text: "撕絲備用", hint: "刀工請選「撕絲備用」。" },
            { text: "，佐以醃製發酵之" },
            { text: "酸筍", hint: "帶有獨特酸香的筍絲，正是此湯開胃關鍵。" },
            { text: "與嫩薑絲，注入清澈" },
            { text: "老母雞高湯", hint: "湯底需用「老母雞高湯」。" },
            { text: "，以小火慢燉至湯清味鮮即可。" }
        ],
        requiredIngredients: ["雞皮", "酸筍", "生薑", "老母雞高湯"],
        requiredPrep: "撕絲備用",
        requiredCook: "小火慢燉",
        failNotes: {
            "明火油煎": "二爺剛挨了打，哪能喝這麼油膩的湯呀！",
            "豬大骨": "湯底太濁啦，這碗要的是清鮮酸爽。"
        },
        storyQuestion: {
            question: "《紅樓夢》中，賈寶玉挨打養傷後，除了「荷葉湯」，他還特別指名要喝哪碗湯？",
            options: ["酸筍雞皮湯", "清蒸大閘蟹湯", "燕窩紅棗湯"],
            answerIndex: 0,
            correctFeedback: "晴雯笑著點頭：「二爺嘴刁得很，喝完了荷葉湯，就偏愛這碗酸筍雞皮湯呢！」",
            wrongFeedback: "晴雯撇撇嘴：「二爺剛挨了打哪能亂吃？他指名要的就是這碗清鮮解膩的酸筍雞皮湯！」"
        },
        winSpeech: "就是這個味兒！酸香開胃，二爺喝了一定歡喜！"
    },
    {
        id: "lu-beef",
        title: "花和尚滷牛肉",
        image: "",
        book: "水滸傳",
        npcName: "魯智深",
        npcIntro: "洒家嘴裡淡出鳥來了！快切兩斤好牛肉，再溫一壺好酒，莫要給洒家上素菜！",
        price: 200,
        fameReward: 40,
        clues: [
            { text: "梁山好漢最愛" },
            { text: "熟牛肉", hint: "食材必選「牛肉」。" },
            { text: "，佐以" },
            { text: "陳年花雕", hint: "搭配「陳年花雕」去腥提香，更添豪氣。" },
            { text: "，切得" },
            { text: "切大塊", hint: "江湖漢子不拘小節，刀工請選「切大塊」。" },
            { text: "，放八角與粗鹽，" },
            { text: "大鍋慢滷", hint: "烹調法請選「大鍋慢滷」。" },
            { text: "，方能解那五臺山清規戒律之饞。" }
        ],
        requiredIngredients: ["牛肉", "陳年花雕", "八角", "粗鹽"],
        requiredPrep: "切大塊",
        requiredCook: "大鍋慢滷",
        failNotes: {
            "去皮切丁": "洒家要大口吃肉，切這麼碎給誰塞牙縫呢！"
        },
storyQuestion: {
  question: "魯智深在五臺山出家後，為什麼忍不住破戒吃肉喝酒，甚至大鬧五臺山？",
  options: [
    "他其實是為了替智真長老試吃新菜單",
    "山上清規太嚴，酒肉蟲發作且受不了眾僧排擠",
    "他誤以為山腳下的酒館是黑店，打算進去查探"
  ],
  answerIndex: 1,
  correctFeedback: "魯智深哈哈大笑：「說得痛快！洒家本就豪爽，憋久了不喝上兩碗怎能行！」",
  wrongFeedback: "魯智深瞪大雙眼：「洒家哪有那麼多彎彎繞繞？就是清規太嚴、酒肉蟲發作憋不住罷了！」"
},
        winSpeech: "痛快！這牛肉滷得夠味，配酒正好！"
    },
    {
        id: "ginseng-fruit",
        title: "五莊觀人參果",
        image: "",
        book: "西遊記",
        npcName: "鎮元大仙",
        npcIntro: "貧道這果子三千年一開花，三千年一結果，小友若能端出其神韻，便算你造化。",
        price: 320,
        fameReward: 65,
        clues: [
            { text: "此果又名草還丹，形如三朝未滿孩童。" },
            { text: "遇金而落", hint: "不可用鐵刀硬切，前處理請選「完整摘取」。" },
            { text: "，遇木而枯，遇水而化，" },
            { text: "遇火而焦", hint: "絕不可開火蒸煮！烹調法請選「冷盤鮮食」。" },
            { text: "。須以紅絲帕墊底的丹盤盛裝，配清露與蜜棗。" }
        ],
        requiredIngredients: ["鮮靈果", "紅絲帕", "清露", "蜜棗"],
        requiredPrep: "完整摘取",
        requiredCook: "冷盤鮮食",
        failNotes: {
            "明火油煎": "哎呀！此果遇火即焦，整盤都化作青煙啦！",
            "籠屜蒸製": "糟蹋靈果了，這果子萬萬蒸不得！"
        },
storyQuestion: {
  question: "在《西遊記》五莊觀一回中，豬八戒一口吞下人參果後，抱怨了什麼？",
  options: [
    "這果子太酸了，應該加點蜂蜜",
    "咽得太快，沒嘗出滋味，想叫師兄再偷一個",
    "吃了覺得肚子餓，還不如吃饅頭"
  ],
  answerIndex: 1,
  correctFeedback: "鎮元大仙撫鬚微笑：「那呆子囫圇吞棗，連個酸甜都沒品出來，倒真惹人發笑。」",
  wrongFeedback: "鎮元大仙搖頭道：「八戒這貪嘴的，是一口吞進去沒嚼，直嚷著沒嘗出味兒呢。」"
},
        winSpeech: "不錯，未曾損其靈氣，果真頗有慧根。"
    },
    {
        id: "plum-warm-wine",
        title: "青梅煮酒",
        image: "",
        book: "三國演義",
        npcName: "曹孟德",
        npcIntro: "適見枝頭梅子青青，忽感前年征張繡時，與使君把酒論英雄，今日再煮一壺如何？",
        price: 260,
        fameReward: 55,
        clues: [
            { text: "盤置" },
            { text: "青梅", hint: "選用酸脆帶青的鮮梅「青梅」。" },
            { text: "，一樽" },
            { text: "陳年花雕", hint: "以「陳年花雕」入壺溫熱。" },
            { text: "。佐以嫩薑絲驅寒與桂花蜜回甘，置於紅泥小爐上" },
            { text: "文火溫煮", hint: "烹調法請選「文火溫煮」，待微沸即止。" },
            { text: "。" }
        ],
        requiredIngredients: ["青梅", "陳年花雕", "生薑", "桂花蜜"],
        requiredPrep: "細切備料",
        requiredCook: "文火溫煮",
        failNotes: {
            "冷盤鮮食": "今日微寒，不把酒溫熱怎麼論英雄呢？"
        },
storyQuestion: {
  question: "「青梅煮酒論英雄」中，曹操指著誰說「今天下英雄，惟使君與操耳」？",
  options: ["袁紹", "劉備", "孫權"],
  answerIndex: 1,
  correctFeedback: "曹操大笑：「使君何必裝驚落筷？天下英雄，果然只有你我二人！」",
  wrongFeedback: "曹操瞇起雙眼：「袁紹、孫權豈入我眼？我說的使君，正是劉備（劉玄德）。」"
},
        winSpeech: "好酒！青梅微酸配溫酒，恰如天下大勢，盡在掌握！"
    },
    {
        id: "clear-fish-balls",
        title: "清湯魚圓",
        image: "",
        book: "儒林外史",
        npcName: "杜少卿",
        npcIntro: "小掌櫃，科舉場上盡是俗物，不如來一碗清淡卻見真功夫的魚圓湯，洗洗這滿嘴銅臭。",
        price: 240,
        fameReward: 50,
        clues: [
            { text: "取新鮮" },
            { text: "白魚", hint: "食材必選刺少肉細的「白魚」。" },
            { text: "，去皮剔骨，細細" },
            { text: "剁泥攪打", hint: "前處理請選「剁泥攪打」。" },
            { text: "，拌入蛋清與薑蔥，擠成圓球入鍋，以" },
            { text: "清湯微沸", hint: "烹調法請選「清湯微沸」，浮起即成。" },
            { text: "浸熟。" }
        ],
        requiredIngredients: ["白魚", "蛋清", "生薑", "青蔥"],
        requiredPrep: "剁泥攪打",
        requiredCook: "清湯微沸",
        failNotes: {
            "油炸後悶煨": "油氣太重啦，這碗湯要的是清雅見真功夫！"
        },
storyQuestion: {
  question: "《儒林外史》中，杜少卿與其他汲汲營營於科舉的文人最大的不同是什麼？",
  options: [
    "他其實是隱藏在民間的絕世劍客",
    "他淡泊功名、豪爽仗義，甚至裝病拒絕朝廷徵辟",
    "他精通經商，是當時南京城最大的酒樓老闆"
  ],
  answerIndex: 1,
  correctFeedback: "杜少卿暢飲一口清湯：「說得好！功名利祿如浮雲，哪及得上一碗清湯魚圓痛快。」",
  wrongFeedback: "杜少卿擺擺手：「在下只是一介散人，最不喜做官與經商，圖的就是淡泊自在罷了。」"
},
        winSpeech: "潔白如玉，入口即化！能得此一碗，勝過十場功名！"
    }
];