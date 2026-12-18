import type { Metadata } from "next";
import { FlaskConical, MousePointer2 } from "lucide-react";
import styles from "./lab.module.css";

export const metadata: Metadata = {
  title: "Layout lab",
  description:
    "Use Typebrim to test five sample components in Chrome. Find clipped text, preview a wrapping fix, and compare results at different widths.",
};

export default function LabPage() {
  return (
    <div className={styles.lab}>
      <div className={styles.intro}>
        <div>
          <p className={styles.kicker}>
            <FlaskConical size={16} aria-hidden /> Typebrim for Chrome
          </p>
          <h1>Layout lab</h1>
        </div>
        <p className={styles.start}>
          Open Typebrim in Chrome and choose{" "}
          <strong>
            <MousePointer2 size={16} aria-hidden /> Pick element
          </strong>
          . Select the first <strong>Continue</strong> button, then run a stress
          test to see how much of the label gets clipped.
        </p>
      </div>
      <nav className={styles.jump} aria-label="Jump to a sample">
        <a href="#clipping">Clipping</a>
        <a href="#wrapping">Wrapping</a>
        <a href="#truncation">Truncation</a>
        <a href="#inputs">Mixed inputs</a>
        <a href="#breakpoints">Breakpoints</a>
      </nav>
      <section id="clipping" className={styles.sample}>
        <div>
          <p className={styles.index}>01 / Hidden overflow</p>
          <h2>Make the label fit</h2>
          <p>
            Try the long action label. Turn on wrapping below and choose
            <strong> Retest same input</strong> to measure the difference.
          </p>
          <label className={styles.toggle}>
            <input id="wrap" type="checkbox" role="switch" />
            Allow text to wrap
          </label>
        </div>
        <div className={styles.stage} data-width="172 px">
          <button
            className={styles.button}
            type="button"
            data-testid="checkout"
          >
            Continue
          </button>
        </div>
      </section>
      <section id="wrapping" className={styles.sample}>
        <div>
          <p className={styles.index}>02 / Flexible height</p>
          <h2>Compare both buttons</h2>
          <p>
            This button grows taller as the text wraps. Pick it, choose
            <strong> Add component</strong> and select the first button with
            wrapping off. Choose <strong>Test components</strong> to compare.
          </p>
        </div>
        <div className={styles.stage} data-width="172 px">
          <button
            className={styles.button}
            type="button"
            data-testid="checkout-fixed"
          >
            Continue
          </button>
        </div>
      </section>
      <section id="truncation" className={styles.sample}>
        <div>
          <p className={styles.index}>03 / Intentional ellipsis</p>
          <h2>When is shortening okay?</h2>
          <p>
            Try the long filename. The ellipsis is deliberate. Decide whether
            someone could still recognize the file without seeing the ending.
          </p>
        </div>
        <div className={styles.stage} data-width="195 px">
          <div className={styles.file} data-testid="file">
            Roadmap.pdf
          </div>
        </div>
      </section>
      <section id="inputs" className={styles.sample}>
        <div>
          <p className={styles.index}>04 / Mixed results</p>
          <h2>Which text breaks first?</h2>
          <p>
            Choose <strong>Test all presets</strong>. Ordinary words wrap here,
            but a long identifier has no spaces where the line can break.
          </p>
        </div>
        <div className={styles.stage} data-width="160 px">
          <span className={styles.label} data-testid="mixed">
            Account
          </span>
        </div>
      </section>
      <section id="breakpoints" className={styles.sample}>
        <div>
          <p className={styles.index}>05 / Responsive label</p>
          <h2>Find the failing width</h2>
          <p>
            Compare the long action label at 600 px and 800 px. Choose
            <strong> Test more widths</strong> to check the range with
            Playwright.
          </p>
        </div>
        <div className={styles.stage} data-width="160 px">
          <span className={styles.label} data-testid="responsive">
            Delivery
          </span>
        </div>
      </section>
    </div>
  );
}
