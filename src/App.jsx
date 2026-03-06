import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Home } from "./pages/Home";
import GlobalHeader from "./components/GlobalHeader";
import GlobalFooter from "./components/GlobalFooter";
function App() {
  return (
    <BrowserRouter>
      <GlobalHeader>
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </GlobalHeader>
      <Home />
      <GlobalFooter />
    </BrowserRouter>
  );
}

export default App;
