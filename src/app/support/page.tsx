import { Guide } from "@/components/Guide";
import { pathFor } from "@/lib/site";

export const metadata = {
  title: "Support",
  description:
    "Try the web tester, check a label in Chrome, undo a CSS preview and troubleshoot width scans.",
};

export default function SupportPage() {
  return (
    <Guide
      eyebrow="Support"
      title="Using Typebrim"
      intro={
        <>
          Try a label in the <a href={pathFor("/")}>web tester</a> without an
          account or installation. The Chrome extension is for testing labels on
          your own pages. It’s not yet available on the Chrome Web Store.
        </>
      }
      sections={[
        {
          id: "web-tester",
          title: "Test your own text",
          content: (
            <p>
              Enter a longer version of your label in the homepage tester. Try a
              phrase with spaces, then a long identifier without spaces. The
              comparison table shows each sample on one line. Select a row to
              try it. Change the container width by dragging the square handle,
              moving the slider or entering a pixel value. The zoom percentage
              only affects the preview. Use Preview wrap to see the label on
              multiple lines, then View CSS to copy the rules. Your custom text
              stays in your browser. See the{" "}
              <a href={pathFor("/privacy")}>privacy notice</a> for details.
            </p>
          ),
        },
        {
          id: "extension",
          title: "Try the Chrome extension",
          content: (
            <ol>
              <li>
                If you already have the extension installed, open the{" "}
                <a href={pathFor("/lab")}>layout lab</a> in desktop Chrome.
                Select Typebrim from the Extensions menu.
              </li>
              <li>
                Choose <strong>Pick element</strong> and select the dark
                Continue button. Choose <strong>Run stress test</strong>. The
                result should show clipped text.
              </li>
              <li>
                Open <strong>CSS experiment</strong>, select{" "}
                <strong>Wrap text</strong> and choose{" "}
                <strong>Preview fix</strong>. Compare the overflow measurements.
                Choose <strong>Undo preview</strong> to restore the original
                styling.
              </li>
              <li>
                Choose <strong>Require full text</strong> to see a Playwright
                draft. Review the test ID and ancestor names before copying.
                Choose <strong>Reset</strong> to restore the original text.
              </li>
            </ol>
          ),
        },
        {
          id: "selection",
          title: "Why can’t I select a label?",
          content: (
            <p>
              Use a regular HTTP or HTTPS page. Pick the plain text inside a
              button or use the arrow keys and Enter. The picker skips editable
              fields, icons and complex labels. Chrome settings, the Chrome Web
              Store, frames and shadow roots are unsupported.
            </p>
          ),
        },
        {
          id: "measurements",
          title: "Why did the result change?",
          content: (
            <p>
              Resizing the window or updating the page can invalidate a
              measurement. Wait for the layout to settle and retest. Typebrim
              measures text geometry and can miss visual obstructions. Check
              whether ellipses or scrolling are intentional before filing a bug.
            </p>
          ),
        },
        {
          id: "reset",
          title: "How do I remove a preview?",
          content: (
            <p>
              Choose <strong>Reset</strong> or close the side panel. Previews
              expire after two minutes. Reload the page if a preview survives a
              crash. Use synthetic test data because page scripts can observe
              temporary edits.
            </p>
          ),
        },
        {
          id: "widths",
          title: "Where is the width scan?",
          content: (
            <p>
              Test a label with a unique, supported <code>data-testid</code>.
              Open <strong>Test more widths</strong> and copy the helper and
              check into your Playwright project. The panel leaves your browser
              window at its current size. Sampling can miss narrow failures.
              Choose a step of 1 to check every integer width in the range.
            </p>
          ),
        },
        {
          id: "help",
          title: "Get help",
          content: (
            <p>
              <a href="https://github.com/SusithD/typebrim-site/issues/new">
                Report a problem on GitHub
              </a>
              . Reports are public. Include your browser version, operating
              system and steps to reproduce the issue in the tester or layout
              lab. Leave out credentials, private URLs and real customer data.
            </p>
          ),
        },
      ]}
    />
  );
}
