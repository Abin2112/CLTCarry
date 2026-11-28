import type {Metadata} from 'next';
import './about-original.css';
export const metadata:Metadata={title:'Our story',description:'Meet the C*LT case. Three designer fragrances in one pocket-sized case.'};
export default function About(){return <main id="main" className="clt-about"><div className="about-shell">
        <section id="cases" className="about-showcase" aria-label="The C*LT case, closed and open">
          <div className="about-case-pair">
            <figure>
              <div className="about-case-art">
                <img src="/brand/clt-case-closed.png" width="325" height="448" alt="Sketch of the closed pocket-size perfume case"/>
              </div>
              <figcaption><span>01</span> Closed</figcaption>
            </figure>
            <figure>
              <div className="about-case-art">
                <img src="/brand/clt-case-open.png" width="330" height="448" alt="Sketch of the open case showing three perfume atomizers"/>
              </div>
              <figcaption><span>02</span> Open</figcaption>
            </figure>
          </div>
        </section>

        <section id="features" className="about-features" aria-labelledby="about-title">
          <h1 id="about-title">Three occasions. Three perfumes. One <em>case.</em></h1>
          <p className="about-intro">The designer fragrance you spray before you leave the house no longer has to stay on your shelf. Now you can carry it with you in the c*lt case.</p>

          <ul className="original-feature-grid" role="list">
            <li>
              <h2>Fits In<br/>Your Pocket.</h2>
              <p>Compact. Travel-friendly.<br/> Easy to carry.</p>
            </li>
            <li>
              <h2>Carry It<br/>Anywhere.</h2>
              <p>Office, travel, gym<br/> or a night out.</p>
            </li>
            <li>
              <h2>Re-apply At<br/>Your Ease.</h2>
              <p>Stay fresh and confident<br/> through the day.</p>
            </li>
            <li>
              <h2>Same <em>Premium</em><br/>Scent.</h2>
              <p>Your designer fragrance,<br/> decanted into a compact case.</p>
            </li>
          </ul>
        </section>
      <div className="about-signoff">Discover. Experience. Carry.</div></div></main>;}
