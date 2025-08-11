import { Chip, Typography } from "@material-tailwind/react";
import { useNavigate } from "react-router-dom";
import homeBgVideo from "src/assets/home_bg.mp4";
import Footer from "src/components/Footer";
import GlitchText from "src/components/GlitchText";
import { DECK_ITEMS } from "src/constant/deck";
import { twMerge } from "tailwind-merge";

export default function Home() {
  return (
    <div className="w-full h-full overflow-y-auto text-neutral-900 flex flex-col">
      <div className="w-full max-w-4xl px-4 md:px-9 pt-6 mx-auto">
        <div className="relative w-full rounded-xl overflow-hidden bg-black">
          <div className="pt-[56.25%]" />
          <video
            className="absolute inset-0 h-full w-full object-cover"
            src={homeBgVideo}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
        </div>
        <div className="flex flex-col gap-y-10 mt-20">
          <Typography className="text-3xl font-semibold text-center break-keep">
            {`바이럴은 즐기고, 수고는 건너뛰세요.\n가장 빠르게 트렌드에 올라타는 방법.`}
          </Typography>
          <Typography className="text-base font-regular text-center break-keep">
            {`따라하기 어려운 바이럴 피드.\nChillDeck이 도와드립니다.\n\n쉽게 따라하고, 즐기세요!`}
          </Typography>
        </div>
        <div className="flex flex-col mt-[7.5rem] rounded-xl overflow-hidden border border-[#000000]">
          <div className="w-full bg-[#000000] flex justify-center">
            <GlitchText speed={1} enableShadows={true} className="custom-class">
              ChillDeck
            </GlitchText>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2">
            {DECK_ITEMS.map((item) => (
              <Item key={item.title} item={item} />
            ))}
          </div>
        </div>
        <div className="my-[7.5rem] flex flex-col gap-y-10">
          <Typography className="text-3xl font-semibold text-center break-keep">
            {`어떤 바이럴 피드가 만들기 어렵던가요?\nChillDeck에게 알려주세요.`}
          </Typography>
          <Typography className="text-base font-regular text-center break-keep mt-4">
            {`우리의 Deck이 가득차는 그날까지 ChillDeck에게 일을 맡겨주세요.\n가장 쉽고 빠르게 만들 방법을 제공하겠습니다.`}
          </Typography>
          <div className="w-full flex items-center justify-center gap-x-6">
            <a href="mailto:minho.sun@rubric.im" className="text-xl font-semibold">
              Email
            </a>
            <a
              href="https://www.threads.com/@chill_deckii"
              className="text-xl font-semibold"
              target="_blank"
              rel="noopener noreferrer"
            >
              Threads
            </a>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export type ItemType = "feed" | "reels";
export type Item = {
  title: string;
  description: string;
  video: string;
  type: ItemType;
  code: string;
  isPlaceholder?: boolean;
};

type ItemProps = {
  item: Item;
};

const Item = ({ item }: ItemProps) => {
  const navigate = useNavigate();

  const { title, description, video, type, code, isPlaceholder } = item;

  const handleClick = () => {
    if (isPlaceholder) return;
    navigate(`/deck/${code}`);
  };

  return (
    <div
      className={twMerge("flex flex-col", !isPlaceholder && "cursor-pointer")}
      onClick={handleClick}
    >
      <div className="relative w-full overflow-hidden bg-[#000000]">
        <div className="pt-[56.25%]" />
        {
          <video
            className="absolute inset-0 h-full w-full object-cover"
            src={video}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
        }
      </div>
      <div className={twMerge("flex flex-col gap-y-2 px-4 py-4", isPlaceholder && "bg-gray-300")}>
        <Chip
          value={type === "feed" ? "피드" : "릴스"}
          className={twMerge(
            "w-fit",
            type === "feed" ? "bg-[#62e1c9] text-black-500" : "bg-[#fe4b66] text-white"
          )}
        />
        <Typography className="text-base font-semibold">{title}</Typography>
        <Typography className="text-sm font-regular">{description}</Typography>
      </div>
    </div>
  );
};
