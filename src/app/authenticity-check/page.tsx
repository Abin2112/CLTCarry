export const metadata = { title: 'Authenticity check | C*LT Carry' };

export default function AuthenticityCheck() {
  return <main id="main" className="information-page carry-help">
    <p className="eyebrow">Authenticity check</p>
    <h1>Original. <em>Every drop.</em></h1>
    <p>Every C*LT perfume is decanted from an original bottle. No dupes, no “inspired by” blends, no copies.</p>
    <section>
      <h2>How we fill your decants</h2>
      <p>Your perfume is decanted from the original bottle into a glass vial with a syringe. Then we secure the lid with adhesive and pack it in your case.</p>
    </section>
    <section>
      <h2>See the proof yourself</h2>
      <p>We keep the proof for our perfumes in one folder, open to anyone with the link.</p>
      <a className="button" href="https://drive.google.com/drive/folders/1z1znO5OWrOVB1F0pTLLImI3gOWfpfkRt" target="_blank" rel="noopener noreferrer">Check authenticity <span aria-hidden="true">↗</span></a>
      <p>Inside, everything is sorted into folders by perfume:</p>
      <ul>
        <li>Bottle image: photos of the original bottles and their batch codes.</li>
        <li>Box details: photos of the original boxes.</li>
        <li>Extracting process: videos of our perfumes being decanted.</li>
      </ul>
    </section>
    <section>
      <h2>How to check</h2>
      <ol>
        <li>Open the authentication folder.</li>
        <li>Pick a section.</li>
        <li>Open the folder with your perfume’s name.</li>
      </ol>
    </section>
    <p>Still have a question about a perfume? Email us at <a href="mailto:support@cltcarry.com">support@cltcarry.com</a> with the perfume name and your order number.</p>
    <p><small>C*LT is not affiliated with the perfume houses whose fragrances we decant. All brand names belong to their owners.</small></p>
  </main>;
}
