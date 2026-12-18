import { BookOpenText, ListTree } from "lucide-react";
import type { ReactNode } from "react";
import styles from "./Guide.module.css";

type GuideProps = {
  eyebrow: string;
  title: string;
  intro: ReactNode;
  sections: { id: string; title: string; content: ReactNode }[];
};

export function Guide({ eyebrow, title, intro, sections }: GuideProps) {
  return (
    <article className={styles.guide}>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>
          <BookOpenText size={17} aria-hidden="true" />
          {eyebrow}
        </p>
        <h1>{title}</h1>
        <p className={styles.lead}>{intro}</p>
      </div>
      <div className={styles.columns}>
        <nav className={styles.index} aria-label="On this page">
          <p className={styles.eyebrow}>
            <ListTree size={16} aria-hidden="true" />
            On this page
          </p>
          <ol>
            {sections.map(({ id, title }, i) => (
              <li key={id}>
                <a href={`#${id}`}>
                  <span aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className={styles.copy}>
          {sections.map(({ id, title, content }, i) => (
            <section
              key={id}
              id={id}
              aria-labelledby={`heading-${id}`}
              tabIndex={-1}
            >
              <h2 id={`heading-${id}`}>
                <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                {title}
              </h2>
              {content}
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
