import { PageHero } from '../components/PageHero';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSiteSettings } from '../hooks/useSiteSettings';

export function PrivacyPolicyPage() {
  const { settings } = useSiteSettings();

  usePageMeta({
    title: 'Privacy Policy',
    description: 'Privacy and cookie policy explaining how चित्रस्पर्श (Chitrasparsh) handles booking inquiries, email notifications, and client privacy.',
    canonicalPath: '/privacy-policy',
  });

  const sections = [
    {
      title: '1. Information We Collect',
      body: 'When you submit a photography booking inquiry or contact message through our website, we collect the details you voluntarily provide: your name, mobile number, email address, selected photography service, event date, venue location, estimated guest count, budget range, and additional notes. For newsletter signups, we collect only your email address.',
    },
    {
      title: '2. How We Use & Store Your Information',
      body: `Booking and contact inquiries are transmitted over HTTPS (in production) to our Node.js & Express backend API. Inquiries are stored inside our private studio database and forwarded via SMTP (Nodemailer) to ${settings.email} solely so ${settings.ownerName} and our studio team can verify availability, prepare quotes, and communicate with you about your event.`,
    },
    {
      title: '3. WhatsApp External Links',
      body: 'Clicking any WhatsApp button opens the official WhatsApp application or web portal with a pre-filled draft message containing the details you chose to share. Opening WhatsApp does not automatically save an inquiry into our studio database, and messages sent inside WhatsApp are governed by WhatsApp’s own privacy policy.',
    },
    {
      title: '4. Cookies & Local Storage',
      body: 'This website uses minimal essential browser storage (such as remembering your cookie consent banner choice) to ensure reliable navigation and security. No sensitive SMTP credentials, secret API keys, or payment card numbers are ever stored in the React frontend or browser cookies.',
    },
    {
      title: '5. Security & Anti-Spam Protections',
      body: 'To protect our studio and visitors, our forms employ input sanitization, server-side validation, IP-based transient rate limiting, honeypot spam fields, and restricted Cross-Origin Resource Sharing (CORS) policies configured exclusively for authorized domains.',
    },
    {
      title: '6. Client Photograph Privacy',
      body: 'Event galleries delivered to clients are kept private via password-protected cloud links upon request. We respect every family’s preference before featuring portraits or wedding highlights publicly on our portfolio website or Instagram.',
    },
    {
      title: '7. Data Retention & Your Rights',
      body: `You may request access, correction, or deletion of your inquiry data or newsletter subscription at any time by emailing ${settings.email} or calling ${settings.phone}. We do not sell, rent, or trade your personal information with third-party marketers.`,
    },
  ];

  return (
    <>
      <PageHero
        eyebrow="Legal & Trust"
        title="Privacy Policy"
        subtitle={`How चित्रस्पर्श (Chitrasparsh) Photography protects your inquiry details, photographs, and personal information.`}
        breadcrumb="Privacy Policy"
      />

      <section className="bg-ivory py-16 lg:py-24">
        <div className="container-luxury max-w-3xl">
          <div className="space-y-8 rounded-[2rem] border border-obsidian/10 bg-white p-8 shadow-editorial sm:p-12">
            <p className="text-xs uppercase tracking-[0.22em] text-gold-deep">
              Effective Date: December 2026
            </p>
            {sections.map((s) => (
              <div key={s.title} className="border-t border-obsidian/8 pt-7 first:border-t-0 first:pt-0">
                <h2 className="font-serif text-2xl font-medium text-obsidian">{s.title}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-charcoal-muted sm:text-[15px]">
                  {s.body}
                </p>
              </div>
            ))}

            <div className="rounded-2xl border border-gold/30 bg-ivory-warm p-6 text-sm text-obsidian">
              <p className="font-serif text-xl font-medium">Privacy Questions?</p>
              <p className="mt-2 text-charcoal-muted">
                Contact <strong>{settings.ownerName}</strong> at{' '}
                <a href={`mailto:${settings.email}`} className="font-medium text-gold-deep underline underline-offset-2">
                  {settings.email}
                </a>{' '}
                or{' '}
                <a href={`tel:${settings.phone}`} className="font-medium text-gold-deep underline underline-offset-2">
                  {settings.phone}
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
