import { useState } from "react";

export const publicBase = "#";
export const customerBase = "#/customer";
export const photo = (name: string) => `${import.meta.env.BASE_URL}ruang-rasa/${name}.webp`;
export const dishPhotos: Partial<Record<string, string>> = {
  M01: "rendang",
  M02: "chicken",
  M03: "tea",
};

export function Photo({
  image,
  alt,
  className = "",
}: {
  image: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState("");
  return failed === image ? (
    <div
      role="img"
      aria-label={alt}
      className={`grid place-items-center bg-secondary p-4 text-center font-bold text-white ${className}`}
    >
      Ruang Rasa · Foto tidak tersedia
    </div>
  ) : (
    <img
      src={photo(image)}
      alt={alt}
      onError={() => setFailed(image)}
      className={`object-cover ${className}`}
    />
  );
}

export const sectionClass = "mx-auto w-full max-w-6xl px-4 py-9 sm:px-8 sm:py-12";
export const rupiah = (amount: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 })
    .format(amount)
    .replace(/\s/g, "");
export function localLabel(time: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat("id-ID", {
    timeZone,
    dateStyle: "long",
    timeStyle: "short",
    hourCycle: "h23",
  }).formatToParts(time);
  return parts
    .map((part, i) =>
      part.type === "literal" && parts[i - 1]?.type === "hour" && parts[i + 1]?.type === "minute"
        ? ":"
        : part.value,
    )
    .join("");
}

// Legacy seed text remains stored in English. User-provided text is passed through.
const sampleContent: Readonly<Record<string, string>> = {
  Mains: "Hidangan Utama",
  Drinks: "Minuman",
  Desserts: "Pencuci Mulut",
  "Beef Rendang Rice": "Nasi Rendang Sapi",
  "Slow-cooked beef with coconut and spices.":
    "Daging sapi dimasak perlahan dengan santan dan rempah.",
  "Grilled Chicken Rice": "Nasi Ayam Panggang",
  "Charcoal-grilled chicken with sambal.": "Ayam panggang arang yang disajikan dengan sambal.",
  "Iced Lemon Tea": "Es Teh Lemon",
  "Freshly brewed tea with lemon.": "Teh seduh segar dengan lemon.",
  "Pandan Pudding": "Puding Pandan",
  "Coconut pudding with palm sugar.": "Puding santan dengan gula aren.",
  "Ginger Lime Soda": "Soda Jahe Jeruk Nipis",
  "House ginger syrup, lime, and soda.": "Sirup jahe racikan kami, jeruk nipis, dan soda.",
  "Reservations are subject to table availability.": "Reservasi mengikuti ketersediaan meja.",
  "Cancel at least three hours before the reservation.":
    "Batalkan setidaknya tiga jam sebelum waktu reservasi.",
  Lemons: "Lemon",
  Rice: "Beras",
  Chicken: "Ayam",
  "Your reservation RSV-20261204-001 is confirmed.":
    "Reservasi Anda dengan ID RSV-20261204-001 telah dikonfirmasi.",
};
export const displayContent = (value: string) =>
  Object.prototype.hasOwnProperty.call(sampleContent, value) ? sampleContent[value] : value;
