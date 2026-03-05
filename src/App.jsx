import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Home } from "./pages/Home";
import GlobalHeader from "./components/GlobalHeader";

function App() {
  return (
    <BrowserRouter>
      <GlobalHeader>
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </GlobalHeader>
      <Home />
    </BrowserRouter>
  );
}

export default App;
