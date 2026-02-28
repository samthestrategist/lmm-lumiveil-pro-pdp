import { useState, useEffect, useRef } from "react";
import { Helmet } from "react-helmet-async";
import * as C from "./config";

/* ── Accordion ── */
function Accordion({ title, children, open, onClick }: { title: string; children: React.ReactNode; open: boolean; onClick: () => void }) {
  return (
    <div className="border-b border-gray-200">
      <button onClick={onClick} className="w-full flex justify-between items-center py-4 px-2 text-left font-semibold text-gray-900 hover:text-rose-600 transition-colors">
        <span>{title}</span>
        <span className="text-xl">{open ? "−" : "+"}</span>
      </button>
      <div className={`overflow-hidden transition-all duration-300 ${open ? "max-h-[2000px] pb-4 px-2" : "max-h-0"}`}>
        {children}
      </div>
    </div>
  );
}

/* ── Star Rating ── */
function Stars({ count }: { count: number }) {
  return <span className="text-amber-400">{"★".repeat(count)}{"☆".repeat(5 - count)}</span>;
}

export default function Index() {
  const [mainImg, setMainImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<number | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showBanner, setShowBanner] = useState(true);
  const [showSticky, setShowSticky] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => setShowSticky(!e.isIntersecting), { threshold: 0 });
    if (heroRef.current) obs.observe(heroRef.current);
    return () => obs.disconnect();
  }, []);

  const checkoutHref = `${C.CHECKOUT_URL.replace(":1", `:${qty}`)}`;

  return (
    <>
      <Helmet>
        <title>{C.PDP_META_TITLE}</title>
        <meta name="description" content={C.PDP_META_DESC} />
        <meta property="og:title" content={C.PDP_H1} />
        <meta property="og:description" content={C.PDP_META_DESC} />
        <meta property="og:image" content={C.PDP_HERO_1} />
        <meta property="og:type" content="product" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <div className="min-h-screen bg-white text-gray-900 font-[DM_Sans,sans-serif]">
        {/* ── S1: Promo Banner ── */}
        {showBanner && (
          <div className="sticky top-0 z-50 bg-rose-600 text-white text-center py-2.5 px-4 text-sm font-medium">
            {C.PDP_PROMO_BANNER}
            <button onClick={() => setShowBanner(false)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/80 hover:text-white text-lg">✕</button>
          </div>
        )}

        {/* ── S2: Hero Split ── */}
        <section ref={heroRef} className="max-w-7xl mx-auto px-4 py-8 lg:py-12">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* LEFT: Gallery */}
            <div className="lg:w-[55%] flex flex-col-reverse lg:flex-row gap-3">
              {/* Thumbnails */}
              <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible">
                {C.GALLERY_IMAGES.map((img, i) => (
                  <button key={i} onClick={() => setMainImg(i)}
                    className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${i === mainImg ? "border-rose-500" : "border-gray-200 hover:border-gray-400"}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
              {/* Main image */}
              <div className="flex-1 rounded-xl overflow-hidden bg-gray-50"
                onTouchStart={(e) => setTouchStart(e.touches[0].clientX)}
                onTouchEnd={(e) => {
                  if (touchStart === null) return;
                  const diff = touchStart - e.changedTouches[0].clientX;
                  if (Math.abs(diff) > 50) {
                    setMainImg(prev => diff > 0 ? Math.min(prev + 1, C.GALLERY_IMAGES.length - 1) : Math.max(prev - 1, 0));
                  }
                  setTouchStart(null);
                }}>
                <img src={C.GALLERY_IMAGES[mainImg]} alt={C.PDP_H1} className="w-full aspect-square object-cover" />
              </div>
            </div>

            {/* RIGHT: Product Info */}
            <div className="lg:w-[45%] flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <Stars count={5} />
                <span className="text-sm text-gray-500">4.8/5.0 (1,247 reviews)</span>
              </div>

              <h1 className="text-2xl lg:text-3xl font-extrabold leading-tight">{C.PDP_H1}</h1>
              <p className="text-gray-600">{C.PDP_HERO_SUBHEAD}</p>

              <ul className="space-y-2">
                {C.PDP_BENEFITS.map((b, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="text-green-600 mt-0.5">✓</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold">${C.PRICE}</span>
                <span className="text-lg text-gray-400 line-through">${C.COMPARE_AT_PRICE}</span>
                <span className="text-sm font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded">Save {Math.round((1 - C.PRICE / C.COMPARE_AT_PRICE) * 100)}%</span>
              </div>

              {/* Quantity selector */}
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">Qty:</span>
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-1.5 text-lg hover:bg-gray-50">−</button>
                  <span className="px-4 py-1.5 font-semibold">{qty}</span>
                  <button onClick={() => setQty(qty + 1)} className="px-3 py-1.5 text-lg hover:bg-gray-50">+</button>
                </div>
              </div>

              <a href={checkoutHref}
                className="block w-full text-center bg-rose-600 hover:bg-rose-700 text-white font-bold py-4 rounded-xl text-lg transition-colors shadow-lg">
                {C.PDP_CTA_PRIMARY}
              </a>

              <p className="text-center text-sm text-gray-500">Free Shipping + 60-Day Results Guarantee</p>

              <div className="flex justify-center gap-6 pt-2">
                {C.PDP_TRUST_BADGES.map((b, i) => (
                  <div key={i} className="flex flex-col items-center text-center text-xs text-gray-600 gap-1">
                    <span className="text-2xl">{b.icon}</span>
                    <span>{b.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── S3: Accordion Info ── */}
        <section className="max-w-3xl mx-auto px-4 py-8 border-t border-gray-100">
          <Accordion title={C.PDP_ACCORDION_HOW_IT_WORKS_TITLE} open={openAccordion === 0} onClick={() => setOpenAccordion(openAccordion === 0 ? null : 0)}>
            <div className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">{C.PDP_ACCORDION_HOW_IT_WORKS}</div>
          </Accordion>
          <Accordion title={C.PDP_ACCORDION_WHATS_INCLUDED_TITLE} open={openAccordion === 1} onClick={() => setOpenAccordion(openAccordion === 1 ? null : 1)}>
            <ul className="list-disc pl-5 text-gray-700 text-sm space-y-1">
              {C.PDP_ACCORDION_WHATS_INCLUDED.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </Accordion>
          <Accordion title={C.PDP_ACCORDION_SCIENCE_TITLE} open={openAccordion === 2} onClick={() => setOpenAccordion(openAccordion === 2 ? null : 2)}>
            <ul className="space-y-3 text-gray-700 text-sm">
              {C.PDP_ACCORDION_SCIENCE.map((s, i) => <li key={i}>• {s}</li>)}
            </ul>
          </Accordion>
          <Accordion title={C.PDP_ACCORDION_DIRECTIONS_TITLE} open={openAccordion === 3} onClick={() => setOpenAccordion(openAccordion === 3 ? null : 3)}>
            <ol className="list-decimal pl-5 text-gray-700 text-sm space-y-2">
              {C.PDP_ACCORDION_DIRECTIONS.map((d, i) => <li key={i}>{d}</li>)}
            </ol>
            <p className="mt-3 text-sm text-gray-500 italic">Pro tip: Use immediately after cleansing, before serums or moisturizers, so wavelengths penetrate without obstruction.</p>
          </Accordion>
          <Accordion title={C.PDP_ACCORDION_BENEFITS_TITLE} open={openAccordion === 4} onClick={() => setOpenAccordion(openAccordion === 4 ? null : 4)}>
            <ul className="space-y-2 text-gray-700 text-sm">
              {C.PDP_ACCORDION_BENEFITS.map((b, i) => <li key={i}>• {b}</li>)}
            </ul>
          </Accordion>
        </section>

        {/* ── S4: Technology Grid ── */}
        <section className="bg-gray-50 py-12">
          <div className="max-w-5xl mx-auto px-4">
            <h2 className="text-2xl font-bold text-center mb-8">Packed With Advanced Technology</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {C.PDP_TECH_GRID.map((t, i) => (
                <div key={i} className="bg-white rounded-xl p-5 text-center shadow-sm">
                  <div className="text-3xl mb-3">{t.icon}</div>
                  <h3 className="font-bold text-sm mb-1">{t.title}</h3>
                  <p className="text-xs text-gray-600">{t.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── S5: Press Quotes ── */}
        <section className="max-w-5xl mx-auto px-4 py-12">
          <h2 className="text-2xl font-bold text-center mb-8">What the Press is Saying</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {C.PDP_PRESS_QUOTES.map((p, i) => (
              <div key={i} className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                <p className="text-sm text-gray-700 italic mb-4">"{p.quote}"</p>
                <p className="text-xs font-semibold text-gray-500">— {p.source}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── S6: Results Timeline ── */}
        <section className="bg-rose-50 py-12">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-2xl font-bold text-center mb-8">What to Expect</h2>
            <img src={C.PDP_BEFORE_AFTER} alt="Before and after results with LumiVeil Pro" className="w-full max-w-2xl mx-auto rounded-xl shadow-md mb-8" />
            <div className="space-y-8">
              {C.PDP_RESULTS.map((r, i) => (
                <div key={i} className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="bg-rose-600 text-white text-xs font-bold px-3 py-1 rounded-full">{r.week}</span>
                    <h3 className="font-bold">{r.title}</h3>
                  </div>
                  <p className="text-sm text-gray-700">{r.body}</p>
                </div>
              ))}
            </div>
            <img src={C.PDP_RESULTS_TIMELINE} alt="LumiVeil Pro results timeline" className="w-full max-w-2xl mx-auto rounded-xl shadow-md mt-8" />
          </div>
        </section>

        {/* ── S7: Reviews ── */}
        <section className="max-w-5xl mx-auto px-4 py-12">
          <h2 className="text-2xl font-bold text-center mb-2">Customer Reviews</h2>
          <div className="flex items-center justify-center gap-2 mb-8">
            <Stars count={5} />
            <span className="text-sm text-gray-500">4.8/5.0 based on 1,247 reviews</span>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {C.PDP_REVIEWS.map((r, i) => (
              <div key={i} className="bg-gray-50 rounded-xl p-5 border border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <Stars count={r.stars} />
                  <span className="text-xs text-green-600 font-medium">✓ Verified Purchase</span>
                </div>
                <p className="text-sm text-gray-700 mb-3">"{r.quote}"</p>
                <div className="flex justify-between items-center text-xs text-gray-500">
                  <span className="font-semibold">{r.name} — {r.location}</span>
                  <span>{r.date}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── S8: FAQ ── */}
        <section className="bg-gray-50 py-12">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="text-2xl font-bold text-center mb-8">Frequently Asked Questions</h2>
            {C.PDP_FAQS.map((f, i) => (
              <Accordion key={i} title={f.q} open={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                <p className="text-sm text-gray-700">{f.a}</p>
              </Accordion>
            ))}
          </div>
        </section>

        {/* ── S9: Final CTA ── */}
        <section className="py-12">
          <div className="max-w-3xl mx-auto px-4 text-center">
            <img src={C.PDP_HERO_1} alt={C.PDP_H1} className="w-64 mx-auto rounded-xl mb-6" />
            <h2 className="text-2xl font-bold mb-3">{C.PDP_FINAL_CTA_TITLE}</h2>
            <p className="text-gray-600 text-sm mb-4">{C.PDP_FINAL_CTA_BODY}</p>
            <p className="text-xl font-extrabold mb-4">
              <span className="line-through text-gray-400">${C.COMPARE_AT_PRICE}</span>{" "}
              <span>${C.PRICE}</span>
              <span className="text-sm font-medium text-rose-600 ml-2">Use code SECRET25 for an extra $25 off</span>
            </p>
            <a href={C.CHECKOUT_URL}
              className="inline-block bg-rose-600 hover:bg-rose-700 text-white font-bold py-4 px-10 rounded-xl text-lg transition-colors shadow-lg">
              Get My LumiVeil Pro™ →
            </a>
            <p className="text-xs text-gray-400 mt-4">60-Day Results Guarantee · Free Shipping · USB-C Rechargeable</p>
          </div>
        </section>

        {/* ── S10: Footer ── */}
        <footer className="bg-gray-900 text-gray-400 py-8">
          <div className="max-w-5xl mx-auto px-4 text-center text-xs space-y-3">
            <p className="text-white font-semibold">{C.BRAND_NAME}</p>
            <p>{C.PDP_DISCLAIMER}</p>
            <p>© {new Date().getFullYear()} {C.BRAND_NAME}. All rights reserved.</p>
          </div>
        </footer>

        {/* ── Sticky Mobile CTA ── */}
        {showSticky && (
          <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 p-3 lg:hidden shadow-[0_-4px_12px_rgba(0,0,0,0.1)]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="font-extrabold text-lg">${C.PRICE}</span>
                <span className="text-sm text-gray-400 line-through ml-2">${C.COMPARE_AT_PRICE}</span>
              </div>
              <a href={checkoutHref}
                className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-3 px-6 rounded-xl text-sm transition-colors">
                Get My LumiVeil Pro™
              </a>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
