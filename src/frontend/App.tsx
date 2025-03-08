import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Index from "@/pages/Index";
import Catalog from "@/pages/Catalog";
import HouseDetail from "@/pages/HouseDetail";
import Image from "@/pages/Image";
import Login from "@/pages/Login";
import NotFound from "@/pages/NotFound";

function App() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/catalog/:page" element={<Catalog />} />
      <Route path="/catalog/rooms/:page" element={<Catalog key="room" type="room" />} />
      <Route path="/catalog/apartments/:page" element={<Catalog key="apartment" type="apartment" />} />
      <Route path="/house/:id" element={<HouseDetail />} />
      <Route path="/image/:id/:number" element={<Image />} />
      <Route path="/login" element={<Login />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
