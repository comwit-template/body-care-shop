/**
 * 견본 상점의 내용. 연결하기 전에는 이 파일을 고치면 화면이 바뀌고, `pnpm seed:catalog` 가 그대로 DB 로 옮긴다.
 * 사진은 `public/sample/` 에 두고 확장자까지 적는다. 카테고리와 상품의 `id` 는 주소로도 쓰므로 영문 소문자, 숫자, 하이픈만 쓴다.
 */
type Option = { name: string; values: string[] };
/** 사진 너비와 높이를 100으로 볼 때 라벨의 왼쪽, 위, 너비, 높이. `bend` 는 병처럼 둥글게 감긴 정도, `turn` 은 기울기다. */
type Mark = {
  at: [left: number, top: number, width: number, height: number];
  bend?: number;
  turn?: number;
};
export type SampleItem = {
  id: string;
  name: string;
  category: string;
  price: number;
  /** 옵션 값마다 가격이 다르면 적는다. */
  prices?: Record<string, number>;
  description: string;
  images: string[];
  /** 옵션마다 값을 모두 곱해 SKU 를 만든다. 비우면 옵션 없는 상품 하나다. */
  options?: Option[];
  /** 품절로 보일 옵션 조합. 값을 `/` 로 잇는다. */
  soldOut?: string[];
  /** 옵션 값에 붙이는 색과 사진. */
  swatches?: { value: string; color?: string; image?: string }[];
  scenes?: { image: string; title: string; text: string }[];
  facts?: [name: string, value: string][];
  table?: { title: string; columns: string[]; rows: string[][] };
  /** 첫 사진의 라벨에 찍는 글. 상표는 가게 이름을 따라간다. */
  print?: Mark & { title: string; line: string };
  /** 라벨 새기기를 받는 상품. */
  engrave?: boolean;
};

/** 견본 사진의 크기. 여기 없는 파일은 4:5(1120×1400)로 본다. */
export const pictureSize = (file: string): [width: number, height: number] =>
  /^hand-[a-z]+\./.test(file)
    ? [2000, 800]
    : file.startsWith("texture-")
      ? [900, 900]
      : file === "bath-shelf.webp"
        ? [1500, 1000]
        : [1120, 1400];
/** 목록에서 쓰는 작은 사진이 `-s` 를 붙여 함께 있는 파일. */
export const hasThumb = (file: string) =>
  !/^(hand|use|bath|texture)-/.test(file);

export const categories = [
  { id: "hand-cream", name: "핸드크림", image: "lemon.webp" },
  { id: "wash", name: "씻는 것", image: "wash.webp" },
  { id: "body", name: "바디", image: "lotion.webp" },
  { id: "balm-oil", name: "밤과 오일", image: "balm.webp" },
];

/** 라벨 새기기의 글자 수, 포장, 사진. 첫 사진의 크기를 먼저 보여 준다. `option` 은 튜브의 크기 옵션과 같은 말이어야 한다. */
export const labelling = {
  max: 12,
  wraps: [
    { name: "선물 상자", price: 3000 },
    { name: "면 주머니", price: 4000 },
  ],
  views: [
    {
      option: "75ml",
      wrap: "",
      image: "label-75.webp",
      at: [37.6, 31.1, 24.4, 30.2],
      bend: 12,
    },
    {
      option: "75ml",
      wrap: "선물 상자",
      image: "label-75-box.webp",
      at: [37.6, 31.1, 24.4, 30.2],
      bend: 12,
    },
    {
      option: "75ml",
      wrap: "면 주머니",
      image: "label-75-pouch.webp",
      at: [37.6, 31.1, 24.4, 30.2],
      bend: 12,
    },
    {
      option: "30ml",
      wrap: "",
      image: "label-30.webp",
      at: [43.1, 39.9, 13.9, 18.1],
      bend: 12,
    },
    {
      option: "30ml",
      wrap: "선물 상자",
      image: "label-30-box.webp",
      at: [42.1, 39.8, 13.7, 17.9],
      bend: 12,
    },
    {
      option: "30ml",
      wrap: "면 주머니",
      image: "label-30-pouch.webp",
      at: [43.1, 39.9, 13.9, 18.1],
      bend: 12,
    },
  ] as ({ option: string; wrap: string; image: string } & Mark)[],
};

/** 성분, 만든 곳, 책임판매업자는 지어내지 않는다. 파는 사람이 확인한 값으로 바꾼다. */
const TO_CONFIRM = "판매자가 확인해서 적을 자리예요";
const cosmetic = (volume: string): [string, string][] => [
  ["용량", volume],
  ["전성분", TO_CONFIRM],
  ["사용기한", TO_CONFIRM],
  ["만든 곳", TO_CONFIRM],
  ["화장품책임판매업자", TO_CONFIRM],
  ["사용할 때 주의할 점", TO_CONFIRM],
];
const scent = (first: string, middle: string, last: string) => ({
  title: "향",
  columns: ["", "나는 향"],
  rows: [
    ["처음", first],
    ["중간", middle],
    ["끝", last],
  ],
});

const tube = ({
  photo,
  title,
  ...item
}: Pick<SampleItem, "id" | "name" | "description" | "table"> & {
  photo: string;
  title: string;
}): SampleItem => ({
  ...item,
  category: "hand-cream",
  price: 28000,
  prices: { "30ml": 16000 },
  options: [{ name: "크기", values: ["30ml", "75ml"] }],
  images: [`${photo}.webp`, "hand-squeeze-m.webp", "use-small.webp"],
  print: { title, line: "hand cream", at: [38.3, 40.8, 22.4, 27.8], bend: 16 },
  engrave: true,
  scenes: [
    {
      image: "use-dot.webp",
      title: "콩알만큼",
      text: "손등에 콩알만큼 덜면 두 손에 넉넉해요.",
    },
    {
      image: "hand-rub-m.webp",
      title: "손등부터",
      text: "손등에서 손끝으로, 마디와 손톱 둘레까지 펴 발라요.",
    },
    {
      image: "texture-cream.webp",
      title: "도톰한 크림",
      text: "흘러내리지 않고, 문지르면 얇게 펴져요.",
    },
  ],
  facts: cosmetic("75ml, 30ml"),
});

export const items: SampleItem[] = [
  tube({
    id: "lemon-pith",
    photo: "lemon",
    title: "lemon pith",
    name: "레몬 속껍질 핸드크림",
    description: "껍질 안쪽 하얀 부분처럼 쌉쌀하고 맑은 향이에요.",
    table: scent("레몬 껍질", "흰 꽃", "마른 나무"),
  }),
  tube({
    id: "fig-leaf",
    photo: "fig",
    title: "fig leaf",
    name: "무화과 잎 핸드크림",
    description: "잎을 손으로 비볐을 때처럼 푸릇하고 살짝 달아요.",
    table: scent("푸른 잎", "덜 익은 무화과", "코코넛 껍질"),
  }),
  tube({
    id: "rice-milk",
    photo: "rice",
    title: "rice milk",
    name: "쌀우유 핸드크림",
    description: "갓 지은 밥에서 올라오는 김처럼 포근한 향이에요.",
    table: scent("따뜻한 쌀", "우유", "흰 사향"),
  }),
  tube({
    id: "cypress-bath",
    photo: "cedar",
    title: "cypress bath",
    name: "편백 욕조 핸드크림",
    description: "물을 막 받은 나무 욕조 옆에 앉은 것 같은 향이에요.",
    table: scent("젖은 편백", "맑은 물", "이끼"),
  }),
  {
    id: "body-lotion",
    name: "바디 로션",
    category: "body",
    price: 38000,
    description: "묽게 흐르고 금방 스며들어 아침에 쓰기 좋아요.",
    images: ["lotion.webp", "use-arm.webp"],
    print: {
      title: "body lotion",
      line: "250 ml",
      at: [38.9, 46.7, 21.7, 26.5],
      bend: 48,
    },
    options: [{ name: "향", values: ["레몬 속껍질", "편백 욕조"] }],
    scenes: [
      {
        image: "texture-lotion.webp",
        title: "흐르는 로션",
        text: "팔 하나에 두 번 눌러 쓰는 양이면 돼요.",
      },
    ],
    facts: cosmetic("250ml"),
  },
  {
    id: "hand-wash",
    name: "핸드 워시",
    category: "wash",
    price: 32000,
    description: "거품이 곱고, 헹군 손에 향이 옅게 남아요.",
    images: ["wash.webp", "use-foam.webp"],
    print: {
      title: "hand wash",
      line: "250 ml",
      at: [37.1, 58.4, 25.5, 24.5],
      bend: 48,
    },
    options: [{ name: "향", values: ["레몬 속껍질", "무화과 잎"] }],
    facts: cosmetic("250ml"),
  },
  {
    id: "body-oil",
    name: "바디 오일",
    category: "balm-oil",
    price: 42000,
    description: "씻고 물기가 남은 몸에 서너 방울 펴 발라요.",
    images: ["oil.webp", "use-drop.webp"],
    print: {
      title: "body oil",
      line: "100 ml",
      at: [41.5, 49.9, 17.2, 25.9],
      bend: 55,
    },
    scenes: [
      {
        image: "texture-oil.webp",
        title: "맑은 오일",
        text: "손바닥에서 데운 다음 발라요.",
      },
    ],
    facts: cosmetic("100ml"),
  },
  {
    id: "sugar-scrub",
    name: "설탕 바디 스크럽",
    category: "body",
    price: 36000,
    description: "젖은 몸에 둥글게 문지르면 설탕 알갱이가 천천히 녹아요.",
    images: ["scrub.webp", "use-scoop.webp"],
    print: {
      title: "sugar scrub",
      line: "200 g",
      at: [29.4, 68.5, 40.7, 18.7],
      bend: 48,
    },
    scenes: [
      {
        image: "texture-scrub.webp",
        title: "녹는 알갱이",
        text: "두 손가락으로 뜬 만큼이면 팔다리에 충분해요.",
      },
    ],
    soldOut: [""],
    facts: cosmetic("200g"),
  },
  {
    id: "hand-balm",
    name: "핸드 밤",
    category: "balm-oil",
    price: 24000,
    description: "손끝으로 녹여 손톱 둘레에 톡톡 발라요. 주머니에 쏙 들어가요.",
    images: ["balm.webp", "use-balm.webp"],
    print: { title: "hand balm", line: "40 g", at: [32.9, 66.7, 34.1, 18.5] },
    facts: cosmetic("40g"),
  },
  {
    id: "bar-soap",
    name: "바 비누",
    category: "wash",
    price: 14000,
    description: "손에 쥐기 좋은 두께로 자른 하얀 비누예요.",
    images: ["soap.webp", "use-soap.webp"],
    print: { title: "bar soap", line: "100 g", at: [32.6, 65, 34.4, 30.4] },
    facts: cosmetic("100g"),
  },
];

type Banner = {
  image: string;
  mobileImage?: string;
  title: string;
  text: string;
  product: string;
  /** 적으면 사진 속 라벨에 이 글이 찍히고, 누르면 라벨 새기기로 간다. */
  engraved?: { text: string; wide: Mark["at"]; tall: Mark["at"] };
};
/** 홈 맨 위의 넘기는 배너. 손동작이 바뀔 때마다 향도 바뀐다. */
export const banners = (
  [
    {
      image: "hand-cup.webp",
      title: "레몬 속껍질",
      text: "두 손에\n담기는 한 줌",
      product: "lemon-pith",
    },
    {
      image: "hand-squeeze.webp",
      title: "무화과 잎",
      text: "콩알만큼\n꾹 짜서",
      product: "fig-leaf",
    },
    {
      image: "hand-rub.webp",
      title: "쌀우유",
      text: "손등부터\n천천히",
      product: "rice-milk",
    },
    {
      image: "hand-pass.webp",
      title: "편백 욕조",
      text: "이름을 새겨\n건네요",
      product: "cypress-bath",
      engraved: {
        text: "지우에게",
        wide: [47.4, 27.3, 4.6, 17.5],
        tall: [43.9, 41.4, 12.6, 15.1],
      },
    },
  ] as Banner[]
).map((banner) => ({
  ...banner,
  mobileImage: banner.image.replace(".webp", "-m.webp"),
  color: "#f6eebb",
}));

/** 가까이 찍은 제형. 누르면 그 상품으로 간다. */
export const closeups = [
  { image: "texture-cream.webp", title: "핸드크림", product: "lemon-pith" },
  { image: "texture-lotion.webp", title: "바디 로션", product: "body-lotion" },
  { image: "texture-oil.webp", title: "바디 오일", product: "body-oil" },
  { image: "texture-scrub.webp", title: "설탕 스크럽", product: "sugar-scrub" },
];

/** 욕실에 놓인 모습. */
export const looks: {
  image: string;
  title: string;
  /** 사진 속 상품. 라벨 자리를 적으면 그 상품의 라벨 글이 찍힌다. */
  items: ({ id: string } & Mark)[];
}[] = [
  {
    image: "bath-basin.webp",
    title: "세면대 옆",
    items: [
      { id: "hand-wash", at: [52.9, 38.3, 20.5, 19.6], bend: 45 },
      { id: "rice-milk", at: [36.1, 58.9, 13.8, 20.9], turn: -74 },
    ],
  },
  {
    image: "bath-shelf.webp",
    title: "선반 위",
    items: [
      { id: "body-lotion", at: [17.5, 54.8, 8.4, 19.3], bend: 45 },
      { id: "hand-wash", at: [34.1, 61.4, 10.1, 18.8], bend: 45 },
      { id: "lemon-pith", at: [52.7, 51.4, 8.2, 18.6], bend: 12 },
    ],
  },
  {
    image: "bath-tub.webp",
    title: "욕조 끝",
    items: [{ id: "body-lotion", at: [54.6, 30.7, 14.2, 16.7], bend: 45 }],
  },
];

/** 첫 진열은 배너 아래에 걸쳐 놓인다. 네 개가 보기 좋다. */
export const sections: { title: string; image?: string; items: string[] }[] = [
  {
    title: "핸드크림",
    items: ["lemon-pith", "fig-leaf", "rice-milk", "cypress-bath"],
  },
  {
    title: "손 다음은 몸",
    items: [
      "hand-wash",
      "body-lotion",
      "body-oil",
      "sugar-scrub",
      "hand-balm",
      "bar-soap",
    ],
  },
];

export const detailNotice =
  "견본 상품이에요. 사진은 AI로 만들었고 가격, 용량, 재고는 예시예요. 실제 상품으로 바꿔 주세요.";
