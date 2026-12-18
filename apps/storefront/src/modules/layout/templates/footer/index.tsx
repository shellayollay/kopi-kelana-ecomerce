import { listCategories } from "@lib/data/categories";
import { listCollections } from "@lib/data/collections";
import { getCmsSettings } from "@lib/data/cms";
import { clx } from "@modules/common/components/ui";

import LocalizedClientLink from "@modules/common/components/localized-client-link";

export default async function Footer() {
  const [{ collections }, productCategories, cms] = await Promise.all([
    listCollections({ fields: "*products" }),
    listCategories(),
    getCmsSettings(),
  ]);

  return (
    <footer className="w-full bg-kelana-olive-dark text-kelana-ivory">
      <div className="content-container flex flex-col w-full">
        <div className="flex flex-col gap-y-10 xsmall:flex-row items-start justify-between py-16">
          <div className="max-w-xs">
            <LocalizedClientLink
              href="/"
              className="text-xl font-bold tracking-[0.3em] uppercase text-kelana-ivory hover:text-white"
            >
              {cms.navBrandName || "Kopi Kelana"}
            </LocalizedClientLink>
            <p className="mt-4 text-sm leading-6 text-kelana-ivory/70">
              {cms.footerDescription || "Biji kopi pilihan dari tanah Nusantara, disangrai segar dan dikirim ke rumahmu."}
            </p>
            <div className="mt-6 flex gap-4 text-sm text-kelana-ivory/80">
              {cms.socialInstagram && (
                <a href={cms.socialInstagram} target="_blank" rel="noreferrer" className="hover:text-white underline">Instagram</a>
              )}
              {cms.socialFacebook && (
                <a href={cms.socialFacebook} target="_blank" rel="noreferrer" className="hover:text-white underline">Facebook</a>
              )}
              {cms.socialTiktok && (
                <a href={cms.socialTiktok} target="_blank" rel="noreferrer" className="hover:text-white underline">TikTok</a>
              )}
            </div>
          </div>
          <div className="text-small-regular gap-10 md:gap-x-16 grid grid-cols-2 sm:grid-cols-3">
            {productCategories && productCategories?.length > 0 && (
              <div className="flex flex-col gap-y-3">
                <span className="text-sm font-semibold uppercase tracking-widest">
                  Kategori
                </span>
                <ul
                  className="grid grid-cols-1 gap-2"
                  data-testid="footer-categories"
                >
                  {productCategories?.slice(0, 6).map((c) => {
                    if (c.parent_category) {
                      return;
                    }

                    const children =
                      c.category_children?.map((child) => ({
                        name: child.name,
                        handle: child.handle,
                        id: child.id,
                      })) || null;

                    return (
                      <li
                        className="flex flex-col gap-2 text-kelana-ivory/70 text-sm"
                        key={c.id}
                      >
                        <LocalizedClientLink
                          className={clx(
                            "hover:text-white",
                            children && "font-medium"
                          )}
                          href={`/categories/${c.handle}`}
                          data-testid="category-link"
                        >
                          {c.name}
                        </LocalizedClientLink>
                        {children && (
                          <ul className="grid grid-cols-1 ml-3 gap-2">
                            {children &&
                              children.map((child) => (
                                <li key={child.id}>
                                  <LocalizedClientLink
                                    className="hover:text-white"
                                    href={`/categories/${child.handle}`}
                                    data-testid="category-link"
                                  >
                                    {child.name}
                                  </LocalizedClientLink>
                                </li>
                              ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            {collections && collections.length > 0 && (
              <div className="flex flex-col gap-y-3">
                <span className="text-sm font-semibold uppercase tracking-widest">
                  Koleksi
                </span>
                <ul
                  className={clx(
                    "grid grid-cols-1 gap-2 text-kelana-ivory/70 text-sm",
                    {
                      "grid-cols-2": (collections?.length || 0) > 3,
                    }
                  )}
                >
                  {collections?.slice(0, 6).map((c) => (
                    <li key={c.id}>
                      <LocalizedClientLink
                        className="hover:text-white"
                        href={`/collections/${c.handle}`}
                      >
                        {c.title}
                      </LocalizedClientLink>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex flex-col gap-y-3">
              <span className="text-sm font-semibold uppercase tracking-widest">
                Belanja & Bantuan
              </span>
              <ul className="grid grid-cols-1 gap-y-2 text-kelana-ivory/70 text-sm">
                <li>
                  <LocalizedClientLink className="hover:text-white" href="/store">
                    Semua Produk
                  </LocalizedClientLink>
                </li>
                <li>
                  <LocalizedClientLink className="hover:text-white" href="/contact">
                    Hubungi Kami
                  </LocalizedClientLink>
                </li>
                <li>
                  <LocalizedClientLink className="hover:text-white" href="/account">
                    Akun
                  </LocalizedClientLink>
                </li>
                <li>
                  <LocalizedClientLink className="hover:text-white" href="/cart">
                    Keranjang
                  </LocalizedClientLink>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="flex w-full justify-between items-center border-t border-kelana-ivory/20 py-6 text-xs text-kelana-ivory/60">
          <p>© {new Date().getFullYear()} {cms.navBrandName || "Kopi Kelana"}. Hak cipta dilindungi.</p>
          <LocalizedClientLink href="/contact" className="hover:text-white underline">
            Kontak & Bantuan
          </LocalizedClientLink>
        </div>
      </div>
    </footer>
  );
}