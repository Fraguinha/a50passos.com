import { useCallback, useEffect, useState } from "react";
import { useMatch } from "react-router-dom";
import { TelephoneFillIcon, WhatsAppIcon } from "@/components/icons";
import { useHouse } from "@/hooks/use-api";
import { SITE } from "@/lib/constants";
import { houseWhatsappMessage, whatsappUrl } from "@/lib/utils";

const GENERIC_MESSAGE = "Olá! Gostaria de saber mais sobre os vossos quartos e apartamentos.";

const buttonClass =
  "relative flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lift ring-4 ring-white/70 transition-[transform,box-shadow,background-color] duration-200 hover:-translate-y-0.5 hover:text-white hover:no-underline hover:shadow-[0_8px_12px_-2px_rgb(16_30_46/0.15),0_20px_40px_-8px_rgb(16_30_46/0.3)] active:translate-y-0";

export default function ContactButtons() {
  const match = useMatch("/house/:id");
  const id = match?.params.id ?? "";
  const { data: house } = useHouse(id, Boolean(match));
  const [ping, setPing] = useState(true);

  const triggerPing = useCallback(() => {
    setPing(false);
    requestAnimationFrame(() => setPing(true));
  }, []);

  useEffect(() => {
    let timer = window.setInterval(triggerPing, 3000);

    const handleVisibility = () => {
      window.clearInterval(timer);
      if (document.visibilityState === "visible") {
        triggerPing();
        timer = window.setInterval(triggerPing, 3000);
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [triggerPing]);

  const message = match && house ? houseWhatsappMessage(house) : GENERIC_MESSAGE;

  return (
    <div className="fixed bottom-5 right-5 z-50 md:bottom-6 md:right-6 flex flex-col items-center gap-3">
      <a href={SITE.phoneHref} className={`${buttonClass} bg-navy hover:bg-navy-light`} aria-label="Ligar para a50passos">
        <TelephoneFillIcon className="h-6 w-6" />
      </a>
      <a
        href={whatsappUrl(message)}
        target="_blank"
        rel="noopener noreferrer"
        className={`${buttonClass} bg-whatsapp hover:bg-[#20BA5C]`}
        aria-label="Contactar via WhatsApp"
      >
        {ping && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-whatsapp opacity-40 [animation-iteration-count:1] motion-reduce:hidden" />
        )}
        <WhatsAppIcon className="relative h-7 w-7" />
      </a>
    </div>
  );
}
