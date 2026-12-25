import Link from 'next/link';

export default function FAQ() {
  return <main id="main" className="information-page carry-help">
    <p className="eyebrow">FAQs</p>
    <h1>Questions, <em>answered.</em></h1>
    <p>Everything you need to know about the case, the perfumes inside and delivery.</p>
    <section>
      <h2>The case</h2>
      <details>
        <summary>What is C*LT Carry?<span aria-hidden="true">+</span></summary>
        <p>A pocket-sized case that holds three perfume decants. Three plans, three perfumes, one case: a scent for the day, one for the evening and one for whatever comes after.</p>
      </details>
      <details>
        <summary>What is a perfume decant?<span aria-hidden="true">+</span></summary>
        <p>A glass vial filled with perfume decanted from the original bottle with a syringe. Same scent, just in a size you can carry.</p>
      </details>
      <details>
        <summary>What is the case made of?<span aria-hidden="true">+</span></summary>
        <p>The case is made of PETG-HS, a tough and durable plastic. The decants inside are glass.</p>
      </details>
      <details>
        <summary>Which colours does it come in?<span aria-hidden="true">+</span></summary>
        <p>Silver, green and black.</p>
      </details>
      <details>
        <summary>Will the decants leak in my pocket or bag?<span aria-hidden="true">+</span></summary>
        <p>The lid of each decant is secured with adhesive, so the chance of a leak is low.</p>
      </details>
      <details>
        <summary>Can I take it on a flight?<span aria-hidden="true">+</span></summary>
        <p>Each 5 ml decant is below the usual 100 ml cabin liquid limit. Check your airport’s liquid and packing rules before flying.</p>
      </details>
    </section>
    <section>
      <h2>The perfumes</h2>
      <details>
        <summary>Are the perfumes original?<span aria-hidden="true">+</span></summary>
        <p>Yes, 100% original. Every perfume is decanted from an original bottle. No dupes, no inspired versions. You can see the proof yourself in our authentication folder, with photos of the original bottles, their batch codes and boxes, and videos of our decanting. You’ll find the link on our <Link href="/authenticity-check">Authenticity check</Link> page.</p>
      </details>
      <details>
        <summary>Can I choose my own perfumes?<span aria-hidden="true">+</span></summary>
        <p>Yes. Choose three different perfumes from the fragrance selection page to build your set.</p>
      </details>
      <details>
        <summary>What sizes do the decants come in?<span aria-hidden="true">+</span></summary>
        <p>Each case currently holds three 5 ml decants.</p>
      </details>
    </section>
    <section>
      <h2>Orders and delivery</h2>
      <details>
        <summary>Do you deliver across India?<span aria-hidden="true">+</span></summary>
        <p>Yes, we ship all across India. Delivery takes 3 to 4 days in Mumbai and 7 to 9 days everywhere else.</p>
      </details>
      <details>
        <summary>Is delivery free?<span aria-hidden="true">+</span></summary>
        <p>Delivery is free on orders over ₹1,999. Check your order summary for the delivery charge on smaller orders.</p>
      </details>
      <details>
        <summary>Is cash on delivery available?<span aria-hidden="true">+</span></summary>
        <p>No, cash on delivery isn’t available. All orders are paid online at checkout.</p>
      </details>
      <details>
        <summary>Can I cancel my order?<span aria-hidden="true">+</span></summary>
        <p>No. Every set is filled to order, so orders can’t be cancelled once they’re placed.</p>
      </details>
      <details>
        <summary>Can I return or replace my order?<span aria-hidden="true">+</span></summary>
        <p>We don’t accept returns. We’ll replace your case if it’s faulty or defective or was broken during delivery, and a decant if it arrives broken or leaking, as long as you tell us within 7 days of delivery. For anything that arrives broken or leaking, we need a video of you unboxing the parcel. Damage after delivery isn’t covered. Full details are in our <Link href="/policies/shipping">Shipping &amp; returns policy</Link>.</p>
      </details>
      <details>
        <summary>How do I get in touch?<span aria-hidden="true">+</span></summary>
        <p>Email us at <a href="mailto:support@cltcarry.com">support@cltcarry.com</a>.</p>
      </details>
    </section>
    <Link href="/contact" className="text-link">Get in touch →</Link>
  </main>;
}
