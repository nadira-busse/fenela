import { describe, expect, it } from "vitest";

import PrivacyPage from "./page";

// Structural checks only (no DOM/rendering dependency, consistent with the
// rest of this repo's node-environment test setup): PrivacyPage is a plain
// Server Component with no auth/data dependency, so calling it directly and
// inspecting the returned element tree is enough to prove it renders
// without authentication and contains the expected hosted-deployment privacy
// information.
function collectText(node: unknown, out: string[] = []): string[] {
  if (typeof node === "string") {
    out.push(node);
    return out;
  }

  if (Array.isArray(node)) {
    for (const child of node) collectText(child, out);
    return out;
  }

  if (node && typeof node === "object" && "props" in node) {
    collectText((node as { props?: { children?: unknown } }).props?.children, out);
  }

  return out;
}

describe("PrivacyPage", () => {
  it("renders without throwing and without any authentication dependency", () => {
    const element = PrivacyPage();

    expect(element).toBeDefined();
  });

  it("scopes the controller and privacy contact to the former hosted service", () => {
    const text = collectText(PrivacyPage()).join(" ").replace(/\s+/g, " ");

    expect(text).toContain("Data controller for the former hosted service:");
    expect(text).toContain("Privacy contact for the former hosted service:");
    expect(text).toContain("Nadira Büsse");
    expect(text).toContain("privacy@nadirabusse.com");
    expect(text).not.toContain("[CONTROLLER NAME]");
    expect(text).not.toContain("[PRIVACY CONTACT EMAIL]");
  });

  it("includes the canonical notice's title and last-updated date", () => {
    const text = collectText(PrivacyPage()).join(" ");

    expect(text).toContain("Privacy Notice");
    expect(text).toContain("Last updated: 28 December 2026");
  });

  it("explains processing, user rights and the former service's availability", () => {
    const text = collectText(PrivacyPage()).join(" ").replace(/\s+/g, " ");

    expect(text).toContain("The hosted service is no longer available.");
    expect(text).toContain(
      "Technical descriptions and references to application controls below describe the preserved implementation."
    );
    expect(text).toContain("The former hosted Fenéla deployment used different GDPR legal bases");
    expect(text).toContain(
      "Fenéla used external services to operate the former hosted deployment."
    );
    expect(text).toContain("Requests about the former hosted service can be sent to");
    expect(text).toContain("access to your personal data;");
    expect(text).toContain("withdrawal of consent where processing is based on consent.");
    expect(text).toContain("There is no soft-delete recovery period.");
    expect(text).toContain("Weekly reflections are generated deterministically");
    expect(text).toContain("Independently hosted copies require scheduled retention processing");
  });

  it("includes earlier suggestions in the optional AI data flow on Regenerate", () => {
    const text = collectText(PrivacyPage()).join(" ").replace(/\s+/g, " ");

    expect(text).toContain(
      "when you choose Regenerate, the suggestions already shown to you during the same intake"
    );
  });

  it("distinguishes the hosted deployment from self-hosted copies", () => {
    const text = collectText(PrivacyPage()).join(" ").replace(/\s+/g, " ");

    expect(text).toContain("former hosted Fenéla deployment operated by Nadira Büsse");
    expect(text).toContain(
      "Anyone who deploys their own copy is responsible for the privacy and data-protection obligations of that deployment"
    );
  });
});
