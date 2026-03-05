import { BrowserRouter, Routes, Route } from "react-router-dom";
import GlobalHeader from "./components/GlobalHeader";
import Home from "./components/HomeMain";
function App() {
  return (
    <BrowserRouter>
      <GlobalHeader>
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </GlobalHeader>
      <Home/>
    </BrowserRouter>
  );
}

export default App;
