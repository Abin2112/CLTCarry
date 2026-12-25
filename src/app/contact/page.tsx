import Link from 'next/link';

export default function Contact() {
  return <main id="main" className="information-page carry-help">
    <p className="eyebrow">Contact</p>
    <h1>Let’s <em>talk.</em></h1>
    <p>Questions about your case, fragrances or delivery? Email us at <a href="mailto:support@cltcarry.com">support@cltcarry.com</a>.</p>
    <p>If you’re asking about an order, please include your order number.</p>
    <Link href="/faq" className="text-link">Explore frequently asked questions →</Link>
  </main>;
}
