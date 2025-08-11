import { Navigate, Route, Routes } from "react-router-dom";
import BaseLayout from "src/layout/BaseLayout";
import VideoFeedPlacement from "src/pages/deck/VideoFeedPlacement";
import Home from "src/pages/home/Home";

export default function UnAuthorizedRoutes() {
  return (
    <Routes>
      <Route element={<BaseLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/deck">
          <Route index element={<Navigate to="hold-and-scroll" />} />
          <Route path="hold-and-scroll" element={<VideoFeedPlacement />} />
        </Route>
      </Route>
    </Routes>
  );
}
