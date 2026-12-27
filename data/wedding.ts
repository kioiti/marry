/**
 * 청첩장에 보이는 글은 이 파일만 고치면 됩니다.
 * 사진을 넣을 때는 이미지 파일을 public/gallery 폴더에 넣고
 * 아래 gallery 목록에 "/gallery/파일명.jpg" 를 추가하세요.
 * 내용을 모두 바꾼 뒤 showGuide 를 false 로 바꾸면 하단 안내 문구가 사라집니다.
 */

export type Account = {
  bank: string;
  number: string;
  holder: string;
};

export type Person = {
  name: string;
  role: string;
  relation: string;
  phone: string;
  father: string;
  mother: string;
  fatherPhone: string;
  motherPhone: string;
  photo: string;
};

export const wedding = {
  showGuide: false,
  bride: {
    name: "엥응",
    role: "신부",
    relation: "딸",
    phone: "",
    father: "차카니자키",
    mother: "빈진",
    fatherPhone: "",
    motherPhone: "",
    photo: "/couple/eungeung.png",
  } satisfies Person,
  groom: {
    name: "훈이",
    role: "신랑",
    relation: "아들",
    phone: "",
    father: "벅벅왕자",
    mother: "벅벅공주",
    fatherPhone: "",
    motherPhone: "",
    photo: "/couple/huni.png",
  } satisfies Person,
  date: "2027-01-01",
  time: "12:30",
  venue: {
    name: "쮼콩 팜",
    hall: "",
    address: "",
  },
  transport: [] as { title: string; body: string }[],
  letter: [] as string[],
  moments: [] as { label: string; text: string }[],
  gallery: [] as { src: string; alt: string }[],
  accounts: {
    bride: [{ bank: "카카오뱅크", number: "3333-47-456532", holder: "쮼콩" }],
    groom: [{ bank: "카카오뱅크", number: "3333-47-456532", holder: "쮼콩" }],
  },
};
