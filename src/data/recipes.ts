import beggarsChickenImage from "../assets/dishes/beggars-chicken.png";
import eggplantFeastImage from "../assets/dishes/eggplant-feast.png";
import lotusSoupImage from "../assets/dishes/lotus-soup.png";
import vegetarianNoodlesImage from "../assets/dishes/vegetarian-noodles.png";
import wudalangCakeImage from "../assets/dishes/wudalang-cake.png";

export interface ClueSegment {
  text: string;
  hint?: string; // 若有值，代表是紅點關鍵字，懸停顯示白話批註
}

export interface Recipe {
  id: string;
  title: string;
  image: string;
  book: string;
  npcName: string;
  npcIntro: string;
  price: number;
  fameReward: number;
  clues: ClueSegment[];
  requiredIngredients: string[];
  requiredPrep: string;
  requiredCook: string;
  failNotes: Record<string, string>; // 特定錯誤組合的趣味評語
  storyQuestion: {
    question: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  };
  winSpeech: string;
}

export const ALL_INGREDIENTS = [
  "中筋麵粉", "老麵", "嫩母雞", "鮮荷葉", "黃泥", "陳年花雕",
  "乾香菇", "冬筍", "手擀素麵", "腐竹", "豬大骨", "老母雞高湯",
  "銀製蓮葉模", "嫩茄子", "雞脯肉", "五香豆乾", "乾果仁"
];

export const ALL_PREPS = ["揉製醒發", "包裹封死", "冷水泡發", "壓模成形", "去皮切丁", "直接下鍋"];
export const ALL_COOKS = ["籠屜蒸製", "埋火煨烤", "小火吊湯", "滾湯沖燙", "油炸後悶煨", "明火油煎"];

export const CHAPTER_ONE_RECIPES: Recipe[] = [
  {
    id: "wudalang-cake",
    title: "武大郎炊餅",
    image: wudalangCakeImage,
    book: "水滸傳",
    npcName: "陳瞎子（說書人）",
    npcIntro: "小掌櫃，老夫今日口乾舌燥，來份鬆軟白胖的炊餅吧！",
    price: 40,
    fameReward: 15,
    clues: [
      { text: "陽穀縣清早挑擔叫賣，" },
      { text: "不經油炸、不見明火", hint: "關鍵：絕對不能用油煎或烤，古人蒸食稱為餅！" },
      { text: "，白胖鬆軟，最宜搭配熱湯。" }
    ],
    requiredIngredients: ["中筋麵粉", "老麵"],
    requiredPrep: "揉製醒發",
    requiredCook: "籠屜蒸製",
    failNotes: {
      "明火油煎": "皮太硬了，這叫燒餅，挑擔叫賣怕是咬不動呀！"
    },
    storyQuestion: {
      question: "這餅明明是用蒸的，為何古人要叫它「炊餅」？",
      options: [
        "宋人避仁宗趙禎（蒸）的諱，故改稱炊餅",
        "因為必須用吹氣的方式把麵團吹胖",
        "因為只有清晨炊煙升起時才賣"
      ],
      answerIndex: 0,
      explanation: "答對了！北宋仁宗名趙禎，與「蒸」同音，民間為避諱便改稱蒸餅為炊餅。"
    },
    winSpeech: "不錯不錯！鬆軟清甜，正是陽穀縣的好手藝！"
  },
  {
    id: "beggars-chicken",
    title: "叫化雞",
    image: beggarsChickenImage,
    book: "射鵰英雄傳",
    npcName: "酒葫蘆（老乞丐）",
    npcIntro: "好小子！隔著兩條街都聞到你這兒的焦泥荷葉香，快上雞！",
    price: 120,
    fameReward: 30,
    clues: [
      { text: "泥巴裹身", hint: "食材必選「黃泥」，用來鎖住熱氣。" },
      { text: "，" },
      { text: "荷葉藏香", hint: "食材必選「鮮荷葉」，包在雞肉與黃泥之間。" },
      { text: "；不入鐵鍋，反借" },
      { text: "炭灰餘溫慢烘", hint: "烹調法請選「埋火煨烤」。" },
      { text: "，破殼之時香氣十里。" }
    ],
    requiredIngredients: ["嫩母雞", "鮮荷葉", "黃泥"],
    requiredPrep: "包裹封死",
    requiredCook: "埋火煨烤",
    failNotes: {
      "直接下鍋": "忘了包裹嚴實，泥巴全掉進湯裡啦！"
    },
    storyQuestion: {
      question: "這道泥巴雞最初是誰在荒郊野外搗鼓出來的？",
      options: [
        "御廚為了躲避皇帝懲罰隨手丟進土裡",
        "流落街頭的叫化子沒鍋具，只好糊泥煨烤",
        "蘇東坡貶官黃州時的創意料理"
      ],
      answerIndex: 1,
      explanation: "正是如此！叫化子偷了雞沒鍋煮，索性裹泥埋火烤，吃的就是這股野趣！"
    },
    winSpeech: "妙極！妙極！這壇陳年花雕就送你小子了，別嫌老叫化子沒帶銅錢！"
  },
  {
    id: "vegetarian-noodles",
    title: "靈台素齋麵",
    image: vegetarianNoodlesImage,
    book: "西遊記",
    npcName: "過路行僧",
    npcIntro: "阿彌陀佛，貧僧西行化緣至此，不知施主能否做一碗清淨素麵？",
    price: 90,
    fameReward: 25,
    clues: [
      { text: "西行萬里，" },
      { text: "不沾葷腥", hint: "切記！絕對不能放「豬大骨」或「老母雞高湯」。" },
      { text: "；取山中" },
      { text: "乾菌", hint: "食材必選「乾香菇」，記得先「冷水泡發」。" },
      { text: "熬湯，佐以嫩筍、豆腐皮，湯色清亮卻鮮美異常。" }
    ],
    requiredIngredients: ["手擀素麵", "乾香菇", "冬筍", "腐竹"],
    requiredPrep: "冷水泡發",
    requiredCook: "小火吊湯",
    failNotes: {
      "豬大骨": "阿彌陀佛……施主，這碗麵犯了葷戒呀！"
    },
    storyQuestion: {
      question: "乾香菇在熬素高湯前，為什麼用「冷水泡發」香氣最足？",
      options: [
        "冷水能慢慢釋放鮮味物質，熱水會破壞細胞與香氣",
        "因為古人沒有熱水可以用",
        "為了讓香菇保持硬脆的口感"
      ],
      answerIndex: 0,
      explanation: "真懂廚藝！冷水慢泡能讓鳥苷酸等鮮味完整保留，湯頭自然清亮鮮美。"
    },
    winSpeech: "善哉善哉，湯清味厚，卻無一絲葷氣，施主慧根深厚。"
  },
  {
    id: "lotus-soup",
    title: "荷葉湯（蓮葉羹）",
    image: lotusSoupImage,
    book: "紅樓夢",
    npcName: "柳清風（挑嘴文人）",
    npcIntro: "聽聞小店敢做府邸精細菜？若不是用模子壓得玲瓏剔透，我可不動筷。",
    price: 180,
    fameReward: 40,
    clues: [
      { text: "金玉其外，" },
      { text: "蓮葉為模", hint: "需要專屬器具「銀製蓮葉模」來「壓模成形」！" },
      { text: "；非只一味清湯，必以銀模壓出豆子大小之形，飄浮於" },
      { text: "雞湯之中", hint: "湯底需用「老母雞高湯」。" }
    ],
    requiredIngredients: ["中筋麵粉", "鮮荷葉", "老母雞高湯", "銀製蓮葉模"],
    requiredPrep: "壓模成形",
    requiredCook: "滾湯沖燙",
    failNotes: {
      "直接下鍋": "形散神亦散！沒有用銀模壓花，考究度只能給六十分。"
    },
    storyQuestion: {
      question: "這道湯在《紅樓夢》裡，是誰為了哄林黛玉開心去庫房找模子做的？",
      options: ["王熙鳳（鳳姐兒）", "薛寶釵", "賈母"],
      answerIndex: 0,
      explanation: "沒錯！正是八面玲瓏的王熙鳳親自安排，連一碗湯都做得如此精細。"
    },
    winSpeech: "好一個玲瓏剔透！這幅「雅緻題字匾額」便贈與小店掛在堂前吧！"
  },
  {
    id: "eggplant-feast",
    title: "茄鯗",
    image: eggplantFeastImage,
    book: "紅樓夢",
    npcName: "劉姥姥",
    npcIntro: "哎喲喂！老身聽說這兒有一碟茄子居然要配十隻雞？快端上來開開眼！",
    price: 300,
    fameReward: 80,
    clues: [
      { text: "五月新茄，" },
      { text: "去皮切丁", hint: "刀工務必選擇「去皮切丁」，否則口感太糙。" },
      { text: "；先以雞油炸之，再佐以" },
      { text: "雞脯、香菌、新筍、五香腐乾，各色乾果", hint: "集齊：嫩茄子、雞脯肉、乾香菇、冬筍、五香豆乾、乾果仁。" },
      { text: "同煨，一碟茄子倒要配十隻雞！" }
    ],
    requiredIngredients: ["嫩茄子", "雞脯肉", "乾香菇", "冬筍", "五香豆乾", "乾果仁"],
    requiredPrep: "去皮切丁",
    requiredCook: "油炸後悶煨",
    failNotes: {},
    storyQuestion: {
      question: "劉姥姥吃下這道茄鯗時，第一反應是什麼？",
      options: [
        "這哪裡是茄子，倒像是雞肉干，真費工夫！",
        "太鹹了，要配三碗白飯！",
        "這茄子連皮都不削，浪費了！"
      ],
      answerIndex: 0,
      explanation: "恭喜完成第一章！這正是賈府「一碟素菜配十隻雞」的極致奢華。"
    },
    winSpeech: "我的佛祖！這哪裡是茄子，倒像是雞肉干！"
  }
];