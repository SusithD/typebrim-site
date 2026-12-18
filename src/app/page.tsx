import { ArrowUpRight } from "lucide-react";
import { Playground } from "@/components/playground/Playground";
import { Film } from "@/components/Film";
import { pathFor } from "@/lib/site";
import s from "./home.module.css";
export default function Home() {
  return (
    <div className="shell">
      <section className={s.intro}>
        <h1>
          Will your text <span>fit?</span>
        </h1>
        <p>Stress-test a label, measure the overflow and try a CSS fix.</p>
      </section>
      <Playground />
      <section className={s.demo} id="demo">
        <div>
          <p className={s.label}>
            <i />
            Typebrim for Chrome
          </p>
          <h2>Test the real thing.</h2>
          <p>
            Pick a label on your page and try six longer versions. Preview a
            fix, undo it, or turn the result into a Playwright check.
          </p>
          <a href={pathFor("/lab")}>
            Explore the layout lab <ArrowUpRight size={18} />
          </a>
        </div>
        <Film />
      </section>
    </div>
  );
}
