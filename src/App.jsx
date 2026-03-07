import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Design from "./pages/Design";
import AboutUs from "./pages/AboutUs";
import GlobalHeader from "./components/GlobalHeader";
import GlobalFooter from "./components/GlobalFooter";

function App() {
  return (
    <BrowserRouter>
      <GlobalHeader />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/design" element={<Design />} />
        <Route path="/about-us" element={<AboutUs />} />
      </Routes>
      <GlobalFooter />
    </BrowserRouter>
  );
}

export default App;
