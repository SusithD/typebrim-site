import { ArrowUpRight } from "lucide-react";
import { Playground } from "@/components/playground/Playground";
import { Film } from "@/components/Film";
import { pathFor } from "@/lib/site";
import s from "./home.module.css";
export default function Home() {
  return (
    <div className="shell">
      <h1 className="visuallyHidden">Text overflow playground</h1>
      <Playground />
      <section className={s.demo} id="demo">
        <Film />
        <div>
          <span>Walkthrough · 22 seconds</span>
          <h2>Find the width that works.</h2>
          <p>
            Try a longer label. Drag the width handle or enter a value, turn on
            wrapping, then inspect the CSS.
          </p>
          <details className={s.transcript}>
            <summary>Read the walkthrough</summary>
            <ol>
              <li>
                The checkout label runs past the dashed line. The orange text
                marks the part that would be hidden.
              </li>
              <li>
                Replace the label with “Confirm your payment”. Move the
                container width slider to the right until the text fits, then
                narrow it until the warning returns.
              </li>
              <li>
                Select <strong>Preview wrap</strong>. The button grows taller,
                the whole label appears and the result changes to “Text fits”.
              </li>
              <li>
                Select <strong>View CSS</strong>, then <strong>Copy CSS</strong>
                . Test the copied rules with the font and padding used by your
                own component.
              </li>
            </ol>
          </details>
          <a href={pathFor("/lab")}>
            Explore the extension test cases <ArrowUpRight size={15} />
          </a>
        </div>
      </section>
    </div>
  );
}
