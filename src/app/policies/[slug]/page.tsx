import {notFound} from 'next/navigation';
const pages:Record<string,{title:string;intro:string;items:[string,string][]}>={

 privacy:{title:'Your privacy.',intro:'This preview demonstrates the customer information required to fulfil a C*LT order.',items:[['Information used','Checkout collects your name, email, Indian mobile number and delivery address. Connected test/live orders are stored in the configured PostgreSQL database. Local demo orders are temporary.'],['Payment details','Payment information is entered through Razorpay Checkout. The store records payment references and status; it does not collect card details.'],['Order messages','Email is used for order updates. WhatsApp updates are optional. Marketing consent is separate from order communication.'],['Cookies & analytics','Your bag and order access reference are stored in this browser. Optional Meta analytics runs only with consent in live mode.'],['Before launch','The client must confirm the legal business identity, contact details, retention periods and privacy-request process before publication.']]},
 terms:{title:'Terms of use.',intro:'This website currently contains sample products, prices and illustrative renders for design and integration testing.',items:[['Preview purchases','Demo payments are simulations. Razorpay Test Mode transactions do not create a fulfilment commitment.'],['Your configured set','Each set contains one case and three different fragrances. The case and fragrances are separately priced in the preview. Final pricing and volumes remain subject to client confirmation.'],['Before live orders','The legal seller details, tax treatment, sale terms, delivery promises and cancellation/refund policies must be approved and published before live checkout is enabled.']]}
};
export default async function Policy({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(slug==='shipping')return <Shipping/>;const p=pages[slug];if(!p)notFound();return <main id="main" className="information-page"><p className="eyebrow">C*LT / INFORMATION</p><h1>{p.title}</h1><div className="policy-note">DRAFT — AWAITING CLIENT APPROVAL</div><p>{p.intro}</p>{p.items.map(([h,t])=><section key={h}><h2>{h}</h2><p>{t}</p></section>)}</main>;}

function Shipping() {
  return <main id="main" className="information-page carry-help">
    <p className="eyebrow">C*LT Carry</p>
    <h1>Shipping &amp; <em>returns.</em></h1>
    <p>Every C*LT order is made for you: we fill each decant with the perfumes you choose. Because of this, we don’t accept returns, exchanges or cancellations.</p>
    <section>
      <h2>Delivery</h2>
      <p>We ship all across India. Delivery takes 3 to 4 days in Mumbai and 7 to 9 days everywhere else. Delivery is free on orders over ₹1,999. Check your order summary for the delivery charge on smaller orders.</p>
    </section>
    <section>
      <h2>Returns and cancellations</h2>
      <p>We don’t accept returns or exchanges on any order. Decants can’t be returned, as they are filled to order. Orders can’t be cancelled once they’re placed.</p>
    </section>
    <section>
      <h2>Replacements</h2>
      <p>Contact us within 7 days of delivery. We will replace</p>
      <ul>
        <li>Your case if it is faulty, defective or broken during delivery.</li>
        <li>A decant if it arrives broken or leaking.</li>
      </ul>
      <p>We can’t replace anything damaged after delivery, for example a case that was dropped or misused.</p>
    </section>
    <section>
      <h2>Unboxing video</h2>
      <p>Please record a video of yourself opening the parcel, from the sealed package with the shipping label visible to the case and decants coming out. We need this video for any claim that a case or decant arrived broken or leaking. Without it, we can’t accept the claim.</p>
    </section>
    <section>
      <h2>How to claim</h2>
      <ol>
        <li>Email us at <a href="mailto:support@cltcarry.com">support@cltcarry.com</a> within 7 days of delivery.</li>
        <li>Include your order number, clear photos of the problem, and your unboxing video if something arrived broken or leaking.</li>
        <li>We will reply within 1–2 working days.</li>
        <li>If your claim is approved, we will send you a replacement. For a case, you will need to send the faulty one back to us at your own cost; we will email you the address.</li>
      </ol>
    </section>
    <section>
      <h2>Refunds</h2>
      <p>We don’t offer refunds on delivered orders.</p>
    </section>
    <p>Contact us at <a href="mailto:support@cltcarry.com">support@cltcarry.com</a>.</p>
  </main>;
}
