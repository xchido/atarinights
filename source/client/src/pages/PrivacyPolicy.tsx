/* Privacy Policy — Boilerplate privacy policy page
   Design: Retro arcade aesthetic matching the rest of AtariNights */

import { motion } from 'framer-motion';

export default function PrivacyPolicy() {
  return (
    <div className="pb-10">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[var(--bg-primary)] to-[var(--bg-secondary)]">
        <div className="container py-12 md:py-16 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="font-arcade text-sm md:text-lg text-[var(--signal-orange)] glow-orange mb-4">
              PRIVACY POLICY
            </h1>
            <p className="font-terminal text-xl md:text-2xl text-[var(--cream)]/70">
              Last updated: April 2026
            </p>
          </motion.div>
        </div>
      </section>

      <div className="container py-8 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          {/* Introduction */}
          <Section title="1. INTRODUCTION">
            <p>
              Welcome to AtariNights.com ("we," "our," or "us"). We respect your privacy and are committed
              to protecting your personal data. This Privacy Policy explains how we collect, use, disclose,
              and safeguard your information when you visit our website at atarinights.com (the "Site").
            </p>
            <p>
              Please read this Privacy Policy carefully. By using the Site, you agree to the collection and
              use of information in accordance with this policy.
            </p>
          </Section>

          {/* Information We Collect */}
          <Section title="2. INFORMATION WE COLLECT">
            <p>We may collect the following types of information:</p>
            <SubHeading text="Information You Provide" />
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Name and email address when you submit a venue or event listing</li>
              <li>Venue or event details you provide through our submission forms</li>
              <li>Any other information you voluntarily provide through the Site</li>
            </ul>
            <SubHeading text="Information Collected Automatically" />
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Browser type and version</li>
              <li>Operating system</li>
              <li>Pages visited and time spent on the Site</li>
              <li>Referring website addresses</li>
              <li>IP address (anonymized where possible)</li>
            </ul>
            <SubHeading text="Cookies and Tracking" />
            <p>
              We use cookies and similar tracking technologies to maintain your session, remember your
              preferences, and analyze Site traffic. You can control cookies through your browser settings.
            </p>
          </Section>

          {/* How We Use Your Information */}
          <Section title="3. HOW WE USE YOUR INFORMATION">
            <p>We use the information we collect to:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Operate, maintain, and improve the Site</li>
              <li>Process and review venue and event submissions</li>
              <li>Communicate with you about your submissions</li>
              <li>Monitor and analyze usage patterns and trends</li>
              <li>Protect against unauthorized access and abuse</li>
              <li>Comply with legal obligations</li>
            </ul>
          </Section>

          {/* Sharing of Information */}
          <Section title="4. SHARING OF INFORMATION">
            <p>
              We do not sell, trade, or rent your personal information to third parties. We may share
              information in the following circumstances:
            </p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>With service providers who assist in operating the Site (hosting, analytics)</li>
              <li>If required by law, regulation, or legal process</li>
              <li>To protect the rights, property, or safety of AtariNights, our users, or the public</li>
              <li>With your consent or at your direction</li>
            </ul>
          </Section>

          {/* Third-Party Services */}
          <Section title="5. THIRD-PARTY SERVICES">
            <p>
              The Site may use third-party services such as Google Analytics and Google Maps. These services
              may collect information about your use of the Site in accordance with their own privacy policies.
              We encourage you to review the privacy policies of any third-party services you interact with.
            </p>
          </Section>

          {/* Data Retention */}
          <Section title="6. DATA RETENTION">
            <p>
              We retain your personal information only for as long as necessary to fulfill the purposes
              outlined in this Privacy Policy, unless a longer retention period is required or permitted by law.
              Venue and event submission data is retained as long as the listing remains active on the Site.
            </p>
          </Section>

          {/* Your Rights */}
          <Section title="7. YOUR RIGHTS">
            <p>Depending on your location, you may have the right to:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Access the personal information we hold about you</li>
              <li>Request correction of inaccurate data</li>
              <li>Request deletion of your personal data</li>
              <li>Opt out of certain data processing activities</li>
              <li>Withdraw consent where processing is based on consent</li>
            </ul>
            <p>
              To exercise any of these rights, please contact us using the information provided on our
              Contact page.
            </p>
          </Section>

          {/* Children's Privacy */}
          <Section title="8. CHILDREN'S PRIVACY">
            <p>
              The Site is not directed to children under the age of 13. We do not knowingly collect
              personal information from children under 13. If you believe we have inadvertently collected
              such information, please contact us so we can promptly delete it.
            </p>
          </Section>

          {/* Security */}
          <Section title="9. SECURITY">
            <p>
              We implement reasonable technical and organizational measures to protect your personal
              information against unauthorized access, alteration, disclosure, or destruction. However,
              no method of transmission over the Internet or electronic storage is 100% secure.
            </p>
          </Section>

          {/* Changes to This Policy */}
          <Section title="10. CHANGES TO THIS POLICY">
            <p>
              We may update this Privacy Policy from time to time. Any changes will be posted on this page
              with an updated "Last updated" date. Your continued use of the Site after any changes
              constitutes your acceptance of the updated policy.
            </p>
          </Section>

          {/* Contact */}
          <Section title="11. CONTACT US">
            <p>
              If you have any questions about this Privacy Policy or our data practices, please visit
              our Contact page or reach out to us at the information provided there.
            </p>
          </Section>
        </motion.div>
      </div>
    </div>
  );
}

/* Reusable section wrapper */
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="font-terminal text-xl text-[var(--signal-orange)] mb-3">{title}</h2>
      <div className="pixel-border p-5 bg-[var(--bg-secondary)]">
        <div className="font-body text-sm text-[var(--cream)]/80 leading-relaxed space-y-3">
          {children}
        </div>
      </div>
    </section>
  );
}

/* Sub-heading inside a section */
function SubHeading({ text }: { text: string }) {
  return (
    <h3 className="font-terminal text-lg text-[var(--highlight-gold)] mt-2 mb-1">{text}</h3>
  );
}
