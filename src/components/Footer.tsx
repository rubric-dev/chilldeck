import { Typography } from "@material-tailwind/react";

export default function Footer() {
  return (
    <div className="w-full bg-black-500">
      <div className="w-full p-9 max-w-4xl mx-auto flex flex-col gap-y-4 justify-between">
        <div className="flex flex-col gap-y-1">
          <Typography className="text-xs text-white">사용문의 및 건의사항</Typography>
          <Typography className="text-xs text-white">
            {`Threads: `}
            <a
              href="https://www.threads.com/@chill_deckii"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="text-neutral-900 hover:text-neutral-700">@chill_deckii</span>
            </a>
          </Typography>
        </div>
        <Typography className="text-xs text-white">
          Copyright © 2025 ChillDeck. All rights reserved.
        </Typography>
      </div>
    </div>
  );
}
