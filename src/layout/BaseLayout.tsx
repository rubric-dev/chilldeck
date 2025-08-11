import { Typography } from "@material-tailwind/react";
import { Outlet, useNavigate } from "react-router-dom";
import logo from "src/assets/chilldeck_logo.avif";

export default function BaseLayout() {
  const navigate = useNavigate();

  const handleLogoClick = () => {
    navigate("/");
  };

  return (
    <div className="w-full h-full grid grid-rows-[auto_1fr] overflow-hidden">
      <div className="w-full bg-white">
        <div className="w-full px-9 py-4 max-w-4xl mx-auto flex flex-col">
          <div className="flex items-center cursor-pointer" onClick={handleLogoClick}>
            <img src={logo} alt="ChillDeck" className="w-16 h-16" />
            <div className="flex flex-col">
              <Typography className="text-2xl font-semibold text-neutral-900">ChillDeck</Typography>
              <Typography className="text-xs text-neutral-500">
                We Handle the Hard Part. You Just Chill.
              </Typography>
            </div>
          </div>
        </div>
      </div>
      <div className="w-full h-full overflow-hidden">
        <Outlet />
      </div>
    </div>
  );
}
