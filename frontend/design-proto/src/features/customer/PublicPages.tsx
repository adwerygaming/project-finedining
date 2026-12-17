import { useState } from "react";
import { type Database, type MenuItem } from "../../domain/model";
import {
  customerBase,
  dishPhotos,
  displayContent,
  Photo,
  rupiah,
  sectionClass,
} from "./presentation";

const gallery = [
  {
    image: "dining",
    title: "Ruang makan",
    alt: "Ruang makan bernuansa kayu dengan lampu gantung yang hangat",
  },
  { image: "rendang", title: "Dari dapur kami", alt: "Rendang sapi dan nasi di piring keramik" },
  {
    image: "chicken",
    title: "Dari panggangan",
    alt: "Ayam panggang disajikan dengan nasi dan sambal",
  },
  { image: "tea", title: "Segar untuk menemani hidangan", alt: "Es teh lemon dengan irisan lemon" },
];

function DishImage({ item, className }: { item: MenuItem; className: string }) {
  const image = dishPhotos[item.id];
  return image ? (
    <Photo image={image} alt={displayContent(item.name)} className={className} />
  ) : (
    <div
      className={`grid place-items-center bg-accent text-primary ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 80 80"
        className="size-24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      >
        <circle cx="40" cy="40" r="31" />
        <circle cx="40" cy="40" r="23" />
        <path d="M33 49c0-12 3-21 16-18 0 12-5 18-16 18Zm0 0 10-10" />
      </svg>
    </div>
  );
}

export function DishCard({ item }: { item: MenuItem }) {
  return (
    <article className="card min-w-0 overflow-hidden rounded-lg border border-base-300 bg-base-100">
      <DishImage item={item} className="aspect-[4/3] w-full" />
      <div className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="text-subheading font-extrabold tracking-tight">
            {displayContent(item.name)}
          </h3>
          <Price item={item} />
        </div>
        <p className="mt-2 text-muted">{displayContent(item.description)}</p>
        <a
          href={`${customerBase}/menu/${encodeURIComponent(item.id)}`}
          className="mt-2 inline-flex min-h-11 items-center font-bold text-primary hover:underline"
        >
          Lihat Hidangan{" "}
          <span aria-hidden="true" className="ml-2">
            ↗
          </span>
        </a>
      </div>
    </article>
  );
}

function Price({ item }: { item: MenuItem }) {
  return (
    <div className="flex flex-wrap items-center gap-2 font-bold text-primary">
      {item.promotionalPrice !== undefined && (
        <del className="text-muted">{rupiah(item.price)}</del>
      )}
      {rupiah(item.promotionalPrice ?? item.price)}
    </div>
  );
}

export function Home({ db }: { db: Database }) {
  const featured = db.menuItems.filter((item) => item.available).slice(0, 3);
  return (
    <>
      <section className="hero relative isolate overflow-hidden bg-neutral text-white">
        <Photo
          image="hero"
          alt="Hidangan Indonesia tersaji di meja kayu bernuansa hangat"
          className="h-60 w-full object-right sm:absolute sm:inset-0 sm:h-full sm:object-center"
        />
        <div
          className="hero-overlay absolute inset-0 -z-0 hidden bg-black/50 sm:block"
          aria-hidden="true"
        />
        <div className="hero-content relative mx-auto max-w-6xl px-5 py-8 sm:flex sm:min-h-[31rem] sm:flex-col sm:items-start sm:justify-center sm:px-8">
          <p className="mb-4 font-extrabold tracking-widest text-white uppercase">
            Dapur Nusantara · Jakarta
          </p>
          <h1 className="max-w-xl text-display leading-tight font-extrabold tracking-tight lg:text-6xl">
            Hidangan istimewa.
            <br />
            Lebih nikmat bersama.
          </h1>
          <p className="mt-4 max-w-md text-base">
            Nikmati hidangan yang dimasak perlahan, sambal segar, dan suasana hangat untuk
            berbincang. Selamat datang di {db.settings.restaurantName}.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#/customer/reserve"
              className="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
            >
              Reservasi Meja →
            </a>
            <a
              href="#/customer/menu"
              className="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
            >
              Jelajahi Menu
            </a>
          </div>
        </div>
      </section>
      <section className="border-b border-base-300 bg-base-100">
        <div className="mx-auto grid max-w-6xl gap-3 px-5 py-4 sm:grid-cols-3 sm:px-8">
          {[
            ["Jam Buka", `Setiap hari, ${db.settings.opensAt}–${db.settings.closesAt}`],
            ["Tempat Duduk", "Dalam Ruangan · Luar Ruangan · VIP"],
            ["Lokasi", "Jakarta, Indonesia · Lokasi demo"],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-wrap gap-x-2">
              <strong className="text-primary">{label}</strong>
              <span className="text-muted">{value}</span>
            </div>
          ))}
        </div>
      </section>
      <section className={sectionClass}>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-2 font-extrabold tracking-widest text-primary uppercase">
              Dari dapur kami
            </p>
            <h2 className="text-heading font-extrabold tracking-tight">Hidangan Andalan</h2>
          </div>
          <a
            href="#/customer/menu"
            className="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
          >
            Lihat Semua Menu
          </a>
        </div>
        {featured.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((item) => (
              <DishCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="alert grid justify-items-center gap-2 rounded-lg border border-dashed border-control px-5 py-7 text-center">
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-full bg-base-200 text-lg font-bold text-primary"
            >
              –
            </span>
            <h3 className="font-extrabold">Menu segera hadir</h3>
            <p className="text-muted">Saat ini belum ada hidangan yang tersedia.</p>
          </div>
        )}
      </section>
      <section className={`${sectionClass} grid items-center gap-5 sm:grid-cols-2`}>
        <Photo image="dining" alt={gallery[0].alt} className="aspect-[3/2] w-full rounded-lg" />
        <div className="max-w-md sm:pl-5">
          <p className="font-bold tracking-widest text-primary uppercase">Suasana Restoran</p>
          <h2 className="mt-2 text-section font-extrabold">Ruang untuk menikmati waktu bersama</h2>
          <p className="my-4 text-base text-muted">
            Untuk makan siang singkat atau makan malam santai bersama teman, selalu ada tempat yang
            pas untuk Anda.
          </p>
          <a
            href="#/customer/about"
            className="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
          >
            Kenali Kami
          </a>
        </div>
      </section>
    </>
  );
}

export function Menu({ db }: { db: Database }) {
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const items = db.menuItems.filter(
    (item) =>
      (!category || item.categoryId === category) &&
      [
        `${item.name} ${item.description}`,
        `${displayContent(item.name)} ${displayContent(item.description)}`,
      ].some((text) => text.toLowerCase().includes(query.trim().toLowerCase())),
  );
  return (
    <section className={sectionClass}>
      <header className="mb-7">
        <p className="font-extrabold tracking-widest text-primary uppercase">Dari dapur kami</p>
        <h1 className="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
          Jelajahi Menu
        </h1>
        <p className="mt-3 max-w-2xl text-base text-muted">
          Nikmati hidangan khas Indonesia, minuman segar, dan pilihan pencuci mulut.
        </p>
      </header>
      <div className="mb-5 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <div role="group" aria-label="Kategori Menu" className="flex flex-wrap gap-2">
          {[{ id: "", name: "Semua Hidangan" }, ...db.menuCategories].map((item) => (
            <button
              type="button"
              className={`btn min-h-11 rounded-md border px-4 font-bold ${category === item.id ? "btn-primary border-primary bg-primary text-primary-content" : "btn-outline btn-primary border-control bg-base-100 text-primary hover:bg-accent"}`}
              key={item.id}
              aria-pressed={category === item.id}
              onClick={() => setCategory(item.id)}
            >
              {displayContent(item.name)}
            </button>
          ))}
        </div>
        <div className="grid min-w-0 gap-1.5">
          <label className="font-bold" htmlFor="menu-search">
            Cari Menu
          </label>
          <input
            id="menu-search"
            className="input min-h-11 w-full rounded-md border border-control bg-base-100 px-3 py-2 text-sm"
            type="search"
            placeholder="Cari nama hidangan"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>
      {items.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <DishCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="alert grid justify-items-center gap-2 rounded-lg border border-dashed border-control px-5 py-7 text-center">
          <span
            aria-hidden="true"
            className="grid size-9 place-items-center rounded-full bg-base-200 text-lg font-bold text-primary"
          >
            –
          </span>
          <h3 className="font-extrabold">Hidangan tidak ditemukan</h3>
          <p className="text-muted">Coba kategori atau kata kunci lain.</p>
        </div>
      )}
    </section>
  );
}

export function MenuDetail({ db, id }: { db: Database; id: string }) {
  const item = db.menuItems.find((dish) => encodeURIComponent(dish.id) === id);
  return (
    <section className={sectionClass}>
      <nav className="breadcrumbs" aria-label="Jejak navigasi">
        <a
          href="#/customer/menu"
          className="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
        >
          ← Kembali ke Menu
        </a>
      </nav>
      {item ? (
        <div className="mt-6 grid items-start gap-6 sm:grid-cols-2">
          <DishImage item={item} className="aspect-[4/3] w-full rounded-lg" />
          <div className="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <header className="mb-7">
              <p className="font-extrabold tracking-widest text-primary uppercase">
                {displayContent(
                  db.menuCategories.find((category) => category.id === item.categoryId)?.name ??
                    "Menu",
                )}
              </p>
              <h1 className="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
                {displayContent(item.name)}
              </h1>
              <p className="mt-3 max-w-2xl text-base text-muted">
                {displayContent(item.description)}
              </p>
            </header>
            <Price item={item} />
            <p className={`mt-3 font-bold ${item.available ? "text-success" : "text-muted"}`}>
              {item.available ? "Tersedia" : "Sedang Tidak Tersedia"}
            </p>
            <div className="mt-6">
              <a
                href="#/customer/reserve"
                className="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
              >
                Reservasi Meja
              </a>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-6">
          <div className="alert grid justify-items-center gap-2 rounded-lg border border-dashed border-control px-5 py-7 text-center">
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-full bg-base-200 text-lg font-bold text-primary"
            >
              –
            </span>
            <h3 className="font-extrabold">Hidangan tidak ditemukan</h3>
            <p className="text-muted">Hidangan ini mungkin sudah tidak tercantum di menu.</p>
          </div>
        </div>
      )}
    </section>
  );
}

export function Information({ db, page }: { db: Database; page: string }) {
  if (page === "promotions") {
    const items = db.menuItems.filter(
      (item) => item.available && item.promotionalPrice !== undefined,
    );
    return (
      <section className={sectionClass}>
        <header className="mb-7">
          <p className="font-extrabold tracking-widest text-primary uppercase">
            Penawaran Saat Ini
          </p>
          <h1 className="mt-2 text-heading font-extrabold tracking-tight sm:text-display">Promo</h1>
          <p className="mt-3 max-w-2xl text-base text-muted">
            Lihat pilihan promo saat ini. Harga mengikuti menu restoran.
          </p>
        </header>
        {items.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <DishCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="alert grid justify-items-center gap-2 rounded-lg border border-dashed border-control px-5 py-7 text-center">
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-full bg-base-200 text-lg font-bold text-primary"
            >
              –
            </span>
            <h3 className="font-extrabold">Belum ada promo</h3>
            <p className="text-muted">
              Lihat menu lengkap untuk mengetahui hidangan yang tersedia.
            </p>
            <a
              href="#/customer/menu"
              className="btn btn-outline btn-primary min-h-11 rounded-md bg-base-100 px-5 py-2 text-sm font-bold"
            >
              Lihat Menu
            </a>
          </div>
        )}
      </section>
    );
  }
  if (page === "gallery")
    return (
      <section className={sectionClass}>
        <header className="mb-7">
          <p className="font-extrabold tracking-widest text-primary uppercase">Lihat Lebih Dekat</p>
          <h1 className="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
            Galeri
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted">
            Intip hidangan dan suasana ruang makan kami. Foto hanya ilustrasi.
          </p>
        </header>
        <div className="grid gap-4 sm:grid-cols-2">
          {gallery.map((item) => (
            <figure
              key={item.image}
              className="overflow-hidden rounded-lg border border-base-300 bg-base-100"
            >
              <Photo image={item.image} alt={item.alt} className="aspect-[3/2] w-full" />
              <figcaption className="p-4 font-bold">{item.title}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    );
  if (page === "about")
    return (
      <section className={sectionClass}>
        <header className="mb-7">
          <p className="font-extrabold tracking-widest text-primary uppercase">Kisah Kami</p>
          <h1 className="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
            Meja untuk Semua
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted">
            Ruang Rasa menyajikan hidangan Nusantara yang akrab di lidah, dengan keramahan yang
            membuat Anda betah.
          </p>
        </header>
        <div className="grid items-start gap-5 sm:grid-cols-2">
          <Photo image="dining" alt={gallery[0].alt} className="aspect-[3/2] w-full rounded-lg" />
          <div className="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <h2 className="text-section font-extrabold">Lebih nikmat jika dinikmati bersama</h2>
            <p className="mt-3 text-base text-muted">
              Awali dengan hidangan panggang, nikmati sambal bersama, lalu tutup dengan pencuci
              mulut. Saat reservasi, Anda dapat memilih area dalam ruangan, luar ruangan, atau VIP.
            </p>
            <div className="mt-5">
              <a
                href="#/customer/reserve"
                className="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
              >
                Cari Meja
              </a>
            </div>
          </div>
        </div>
      </section>
    );
  if (page === "contact")
    return (
      <section className={sectionClass}>
        <header className="mb-7">
          <p className="font-extrabold tracking-widest text-primary uppercase">
            Rencanakan Kunjungan Anda
          </p>
          <h1 className="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
            Kontak &amp; Jam Buka
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted">
            Informasi yang perlu Anda ketahui sebelum melakukan reservasi.
          </p>
        </header>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <h2 className="text-subheading font-extrabold">Jam Buka</h2>
            <p className="mt-2 text-base">
              {db.settings.opensAt}–{db.settings.closesAt} setiap hari
            </p>
            <p className="mt-2 text-muted">Zona waktu restoran: {db.settings.timeZone}</p>
          </div>
          <div className="card min-w-0 rounded-lg border border-base-300 bg-base-100 p-5 sm:p-6">
            <h2 className="text-subheading font-extrabold">Lokasi &amp; Kontak</h2>
            <p className="mt-2">Jl. Melati No. 12, Jakarta, Indonesia</p>
            <p className="mt-2 text-muted">
              Alamat di atas hanya contoh. Prototipe ini tidak menyediakan layanan telepon atau
              kanal pesan aktif.
            </p>
          </div>
        </div>
      </section>
    );
  if (page === "faq") {
    const faqs = [
      [
        "Apakah reservasi saya langsung dikonfirmasi?",
        "Tidak. Permintaan berstatus Menunggu hingga staf restoran menyetujuinya.",
      ],
      [
        "Berapa lama durasi reservasi?",
        `${db.settings.durationMinutes} menit. ${displayContent(db.settings.reservationPolicy)}`,
      ],
      [
        "Kapan batas waktu pembatalan?",
        `Pembatalan dapat dilakukan hingga ${db.settings.cancellationMinutes} menit sebelum waktu reservasi. ${displayContent(db.settings.cancellationPolicy)}`,
      ],
      [
        "Bisakah saya meminta kursi bayi atau memesan menu lebih awal?",
        "Bisa. Tambahkan permintaan tempat duduk dan pilihan menu pada langkah Data Pemesan. Tidak ada pembayaran yang dikenakan.",
      ],
      [
        "Apakah saya akan menerima surel?",
        "Prototipe ini tidak mengirim surel. Anda dapat mencetak atau menyimpan e-tiket dari halaman konfirmasi.",
      ],
    ];
    return (
      <section className={sectionClass}>
        <header className="mb-7">
          <p className="font-extrabold tracking-widest text-primary uppercase">
            Informasi untuk Anda
          </p>
          <h1 className="mt-2 text-heading font-extrabold tracking-tight sm:text-display">
            Pertanyaan Umum
          </h1>
        </header>
        <div className="grid max-w-3xl gap-3">
          {faqs.map(([question, answer]) => (
            <details
              key={question}
              className="collapse rounded-md border border-base-300 bg-base-100 px-4"
            >
              <summary className="collapse-title min-h-11 cursor-pointer px-0 py-3 font-bold">
                {question}
              </summary>
              <p className="collapse-content pb-4 text-muted">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    );
  }
  return (
    <section className={sectionClass}>
      <div className="alert grid justify-items-center gap-2 rounded-lg border border-dashed border-control px-5 py-7 text-center">
        <span
          aria-hidden="true"
          className="grid size-9 place-items-center rounded-full bg-base-200 text-lg font-bold text-primary"
        >
          –
        </span>
        <h3 className="font-extrabold">Halaman tidak ditemukan</h3>
        <p className="text-muted">Kembali ke beranda restoran.</p>
        <a
          href="#/customer"
          className="btn btn-primary min-h-11 rounded-md px-5 py-2 text-sm font-bold"
        >
          Ke Beranda
        </a>
      </div>
    </section>
  );
}
