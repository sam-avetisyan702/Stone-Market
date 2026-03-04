import { BrowserRouter, Routes, Route } from "react-router-dom";
import GlobalHeader from "./components/GlobalHeader";
function App() {
  return (
    <BrowserRouter>
      <GlobalHeader>
        {/* <Route path="/" element={<Home />} /> */}
      </GlobalHeader>
    </BrowserRouter>
  );
}

export default App;
