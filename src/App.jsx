import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Design from "./pages/Design";
import AboutUs from "./pages/AboutUs";
import Contact from "./pages/Contact";
import Chat from "./pages/Chat";
import Favorites from "./pages/Favorites"
import GlobalHeader from "./components/GlobalHeader";
import GlobalFooter from "./components/GlobalFooter";
import WhishList from "./pages/WhishList";
import ProductDetails from "./pages/PrdDetails"; 

function App() {
  return (
    <BrowserRouter>
      <GlobalHeader />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/design" element={<Design />} />
        <Route path="/about-us" element={<AboutUs />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/whishlist" element={<WhishList />} />
      </Routes>
      <GlobalFooter />
    </BrowserRouter>
  );
}

export default App;