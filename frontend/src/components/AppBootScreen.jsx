"use client";

import Image from "next/image";

export default function AppBootScreen() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-white">
      <Image
        src="/images/logo.svg"
        alt="Eglise de Boumerdes"
        width={120}
        height={120}
        priority
        className="h-28 w-28 object-contain"
      />
    </div>
  );
}
