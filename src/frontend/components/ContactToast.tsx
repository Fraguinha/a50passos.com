import { useState } from "react";
import { SITE } from "@/lib/constants";

export default function ContactToast() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      className="fixed bottom-0 left-0 z-10 mb-0 w-full overflow-hidden rounded-bs border border-black/10 bg-white/85 bg-clip-padding text-center text-[.875rem] shadow-[0_.25rem_.75rem_rgba(0,0,0,.1)] backdrop-blur-[10px]"
    >
      <div className="flex items-center border-b border-black/5 bg-white/85 bg-clip-padding px-3 py-1 text-gray-600">
        <strong className="mr-auto text-[#007bff]">Contacte-nos</strong>
        <button
          type="button"
          aria-label="Close"
          onClick={() => setVisible(false)}
          className="mb-1 ml-2 cursor-pointer text-[1.5rem] font-bold leading-none text-black opacity-50 [text-shadow:0_1px_0_#fff] hover:opacity-75"
        >
          &times;
        </button>
      </div>
      <div className="p-3">
        Telemóvel: <a href={SITE.phoneHref}>{SITE.phone}</a> | Email: <a href={SITE.emailHref}>{SITE.email}</a>
      </div>
    </div>
  );
}
