import { BrowserRouter } from "react-router-dom";
import "./App.css";
import UnAuthorizedRoutes from "./routes/UnAuthorizedRoutes";

function App() {
  return (
    <BrowserRouter>
      <div className="w-screen h-screen bg-white text-neutral-900">
        <UnAuthorizedRoutes />
      </div>
    </BrowserRouter>
  );
}

export default App;
