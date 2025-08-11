import chillDeckPlease1Video from "src/assets/chilldeck_please_1.mp4";
import chillDeckPlease2Video from "src/assets/chilldeck_please_2.mp4";
import chillDeckPlease3Video from "src/assets/chilldeck_please_3.mp4";

import holdAndScrollVideo from "src/assets/hold_and_scroll.mp4";
import { Item } from "src/pages/home/Home";

export const DECK_ITEMS: Item[] = [
  {
    title: "Hold and Scroll",
    video: holdAndScrollVideo,
    type: "feed",
    description:
      "점을 잡고 드래그하면 내 피드가 살아 움직일 거에요.\n가지고 있는 짧은 영상을 흥미로운 피드로 전환해보세요.",
    code: "hold-and-scroll",
  },
  {
    title: "아직 생성중...",
    video: chillDeckPlease1Video,
    type: "reels",
    description:
      "새로운 Deck을 채울 수 있게 아이디어를 제안해주세요. SNS에서 흥미롭게 보았던 모든 종류의 바이럴 피드를 알려주세요!",
    code: "isPlaceholder",
    isPlaceholder: true,
  },
  {
    title: "당신의 도움이",
    video: chillDeckPlease2Video,
    type: "reels",
    description:
      "새로운 Deck을 채울 수 있게 아이디어를 제안해주세요. SNS에서 흥미롭게 보았던 모든 종류의 바이럴 피드를 알려주세요!",
    code: "isPlaceholder",
    isPlaceholder: true,
  },

  {
    title: "필요합니다",
    video: chillDeckPlease3Video,
    type: "feed",
    description:
      "새로운 Deck을 채울 수 있게 아이디어를 제안해주세요. SNS에서 흥미롭게 보았던 모든 종류의 바이럴 피드를 알려주세요!",
    code: "isPlaceholder",
    isPlaceholder: true,
  },
];
