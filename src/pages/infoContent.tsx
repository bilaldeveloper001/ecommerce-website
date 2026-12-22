import type { ReactNode } from "react";

const Sample = () => (
  <p className="border border-line bg-linen p-3 text-sm">Sample text for a demo store. Plainfold does not sell or ship anything.</p>
);

function Table({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[420px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-charcoal">
            {head.map((h) => (
              <th key={h} scope="col" className="py-2 pr-4 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.join()} className="border-b border-line">
              {r.map((c, i) => (i === 0 ? <th key={i} scope="row" className="py-2 pr-4 font-medium">{c}</th> : <td key={i} className="py-2 pr-4">{c}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface InfoPage {
  slug: string;
  title: string;
  description: string;
  body: ReactNode;
}

export const INFO_PAGES: InfoPage[] = [
  {
    slug: "shipping",
    title: "Shipping",
    description: "Plainfold shipping costs and times. US addresses only.",
    body: (
      <>
        <Sample />
        <Table
          head={["Method", "Cost", "Arrives"]}
          rows={[
            ["Standard", "$8, free on orders over $100 after discounts", "5–7 business days"],
            ["Express", "$18", "2 business days"],
          ]}
        />
        <p>We ship to US addresses only. Orders placed by 1 p.m. ET on a business day leave the same day.</p>
        <p>If an order is delayed, we email you with a new date and offer a full refund.</p>
        <p>Sales tax is calculated at checkout.</p>
      </>
    ),
  },
  {
    slug: "returns",
    title: "Returns",
    description: "Plainfold's 30-day return policy.",
    body: (
      <>
        <Sample />
        <p>Return unworn items with tags within 30 days of delivery for a refund to your original payment method.</p>
        <p>Returns are free for US orders. Refunds are issued within 5 business days of receiving the item.</p>
        <p>Final sale items, earrings, and worn shoes can’t be returned.</p>
      </>
    ),
  },
  {
    slug: "size-guide",
    title: "Size guide",
    description: "US sizing for Plainfold clothing, shoes and belts, in inches.",
    body: (
      <>
        <p>Measurements are body measurements in inches. Each product page notes how that item fits.</p>
        <h2 className="text-xl font-medium">Tops, dresses, skirts and coats</h2>
        <Table
          head={["Size", "Women’s bust", "Women’s waist", "Men’s chest", "Men’s waist"]}
          rows={[
            ["XS", "31–32", "24–25", "33–34", "27–28"],
            ["S", "33–34", "26–27", "35–37", "29–31"],
            ["M", "35–36", "28–29", "38–40", "32–34"],
            ["L", "37–39", "30–32", "41–43", "35–37"],
            ["XL", "40–42", "33–35", "44–46", "38–40"],
          ]}
        />
        <h2 className="text-xl font-medium">Trousers and jeans</h2>
        <p>Sizes are your waist in inches. Women’s sizes run 24 to 32; men’s sizes run 28 to 38.</p>
        <h2 className="text-xl font-medium">Shoes</h2>
        <p>Whole US sizes. Women’s 5 to 11 are marked W; men’s 7 to 13 are marked M. A women’s size is about 1.5 sizes larger than the same men’s size.</p>
        <h2 className="text-xl font-medium">Belts</h2>
        <Table head={["Size", "Fits waist"]} rows={[["S", "28–30"], ["M", "32–34"], ["L", "36–38"]]} />
      </>
    ),
  },
  {
    slug: "privacy",
    title: "Privacy",
    description: "How the Plainfold demo store handles your information.",
    body: (
      <>
        <Sample />
        <p>This demo stores the email, shipping address and order details you enter at checkout, and your account email if you sign up. Please use made-up details.</p>
        <p>Card details are entered on Stripe’s page and never reach our server. Only Stripe test cards work here.</p>
        <p>Your cart is saved in your browser. We do not use advertising or tracking cookies.</p>
      </>
    ),
  },
  {
    slug: "terms",
    title: "Terms",
    description: "Terms of use for the Plainfold demo store.",
    body: (
      <>
        <Sample />
        <p>Plainfold is a portfolio demo. No products are sold, no payments are taken, and nothing ships.</p>
        <p>Product names, prices and reviews are invented for demonstration. Prices are in US dollars, before tax.</p>
      </>
    ),
  },
  {
    slug: "contact",
    title: "Contact",
    description: "Contact information for the Plainfold demo store.",
    body: (
      <>
        <Sample />
        <p>Plainfold is a demo store, so there is no customer service team and no orders to help with.</p>
        <p>For questions about how this store was built, contact Bilal Developer.</p>
      </>
    ),
  },
];
