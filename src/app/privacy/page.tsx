import { Guide } from "@/components/Guide";
import { pathFor } from "@/lib/site";

export const metadata = {
  title: "Privacy notice",
  description:
    "How the Typebrim web tester and Chrome extension handle page text, measurements, previews and exports.",
};

export default function PrivacyPage() {
  return (
    <Guide
      eyebrow="Updated 18 December 2026"
      title="Privacy notice"
      intro="Typebrim checks whether text fits. Both the web tester and the Chrome extension process text locally in your browser. Neither sends page content to the developer or other servers, uses analytics or requires an account."
      sections={[
        {
          id: "web-tester",
          title: "Web tester",
          content: (
            <p>
              You can use the <a href={pathFor("/")}>homepage tester</a> without
              installing the extension. Custom text stays in your browser and is
              used only to render and measure the example. The tester does not
              inspect other tabs.
            </p>
          ),
        },
        {
          id: "extension-access",
          title: "What the extension accesses",
          content: (
            <>
              <p>
                Clicking Typebrim grants temporary access to the active tab. The
                extension checks the tab address to confirm it uses HTTP or
                HTTPS. It uses the scripting permission to run its packaged
                picker and measurement code. The side panel shows controls and
                results.
              </p>
              <p>
                The picker responds to pointer movement, clicks and navigation
                keys. Keyboard navigation can inspect multiple candidate labels
                across the page. Typebrim reads text, element types, test IDs,
                parent elements, CSS properties and dimensions. It does not log
                keystrokes, save browsing history or take screenshots.
              </p>
            </>
          ),
        },
        {
          id: "retention",
          title: "Temporary changes and retention",
          content: (
            <>
              <p>
                During a test, the extension holds the original label in memory
                and temporarily replaces it with synthetic text. Comparisons
                test labels one at a time. CSS previews add a temporary
                attribute and stylesheet. Page scripts can observe and respond
                to these changes. Use synthetic data and avoid confidential
                pages.
              </p>
              <p>
                Choose <strong>Reset</strong> or close the panel to end a
                preview. Previews expire after two minutes. A result may remain
                visible in the current panel until you reset or close it.
                Typebrim attempts to restore the label without overwriting newer
                page edits. Reload the page if a crash prevents cleanup. The
                extension does not save page content to persistent storage.
              </p>
            </>
          ),
        },
        {
          id: "sharing",
          title: "What you choose to share",
          content: (
            <>
              <p>
                Copy actions write to your clipboard. Playwright drafts and
                scenarios may include a test ID, ancestor tag names, viewport,
                synthetic input and settings. Markdown reports omit the original
                label, page address and test ID. Review exports before sharing.
                Your device and other software control clipboard history and
                pasted copies.
              </p>
              <p>
                Width scans run separately in your Playwright environment.
                Running a copied test can load the site you specify and trigger
                that site’s normal network activity.
              </p>
            </>
          ),
        },
        {
          id: "limited-use",
          title: "Limited Use",
          content: (
            <p>
              Typebrim uses data only for the layout testing features described
              here. It does not sell data, transfer it for advertising or use it
              to determine creditworthiness. Typebrim’s use of information
              received from Google APIs adheres to the{" "}
              <a href="https://developer.chrome.com/docs/webstore/program-policies/limited-use">
                Chrome Web Store User Data Policy
              </a>
              , including the Limited Use requirements.
            </p>
          ),
        },
        {
          id: "website",
          title: "Website and support",
          content: (
            <p>
              This website has no analytics or tracking scripts. The hosting
              provider may process routine request information such as IP
              addresses to serve and secure the site. For questions, visit{" "}
              <a href={pathFor("/support")}>support</a>. Keep personal and
              sensitive information out of public issue reports.
            </p>
          ),
        },
      ]}
    />
  );
}
