import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import ContactButtons from "@/components/ContactButtons";
import Index from "@/pages/Index";
import Catalog from "@/pages/Catalog";
import HouseDetail from "@/pages/HouseDetail";
import Image from "@/pages/Image";
import Login from "@/pages/Login";
import NotFound from "@/pages/NotFound";

function App() {
  const location = useLocation();
  const showContact = !location.pathname.startsWith("/image/") && location.pathname !== "/login";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname, location.search]);

  return (
    <>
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
      {showContact && <ContactButtons />}
    </>
  );
}

export default App;
