import { Route, Routes } from "react-router-dom";
import BaseLayout from "src/layout/BaseLayout";
import VideoFeedPlacement from "src/pages/home/VideoFeedPlacement";

export default function UnAuthorizedRoutes() {
  return (
    <Routes>
      <Route element={<BaseLayout />}>
        <Route path="/" element={<VideoFeedPlacement />} />
      </Route>
    </Routes>
  );
}
