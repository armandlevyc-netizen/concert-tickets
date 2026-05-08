import { FileText } from 'lucide-react'

const SECTIONS = [
  {
    title: '1. Acceptance of Terms',
    body: 'By accessing or using The Arena ticketing platform, you confirm that you are at least 18 years old or have the consent of a parent or guardian, and that you agree to be bound by these Terms of Service. If you do not agree, please do not use our services.',
  },
  {
    title: '2. Account Registration',
    body: 'You must provide accurate and complete information when creating an account. You are responsible for maintaining the confidentiality of your login credentials and for all activities that occur under your account. Notify us immediately of any unauthorized use.',
  },
  {
    title: '3. Ticket Purchases',
    body: 'All ticket sales are final. Tickets are sold subject to availability and our Ticket Policies. The Arena acts as an authorized ticketing agent and is not responsible for event cancellations caused by third-party organizers beyond our control.',
  },
  {
    title: '4. Prohibited Conduct',
    body: 'You agree not to: (a) resell tickets at a markup without authorization; (b) use automated bots or scripts to purchase tickets; (c) provide false information during registration or checkout; (d) attempt to circumvent security measures on the platform.',
  },
  {
    title: '5. Intellectual Property',
    body: 'All content on The Arena platform — including logos, graphics, event descriptions, and software — is the property of The Arena Ticketing or its licensors. You may not reproduce, distribute, or create derivative works without prior written consent.',
  },
  {
    title: '6. Limitation of Liability',
    body: 'The Arena shall not be liable for any indirect, incidental, or consequential damages arising from your use of the platform, including but not limited to loss of data, revenue, or event access due to circumstances beyond our reasonable control.',
  },
  {
    title: '7. Privacy',
    body: 'Your use of the platform is also governed by our Privacy Policy. We collect and process personal data solely for the purpose of providing ticketing services and improving your experience. We do not sell your data to third parties.',
  },
  {
    title: '8. Modifications to Terms',
    body: 'The Arena reserves the right to update these Terms of Service at any time. Continued use of the platform after changes are posted constitutes your acceptance of the revised terms. We encourage you to review this page periodically.',
  },
  {
    title: '9. Governing Law',
    body: 'These Terms of Service shall be governed by and construed in accordance with the laws of the Republic of the Philippines. Any disputes arising from these terms shall be subject to the exclusive jurisdiction of the courts of Metro Manila.',
  },
  {
    title: '10. Contact',
    body: 'If you have questions about these Terms of Service, please contact our support team through the Help Center. We aim to respond to all inquiries within 2–3 business days.',
  },
]

export default function TermsOfService() {
  return (
    <main className="bg-gray-950 min-h-screen pb-20 pt-12">
      <div className="max-w-3xl mx-auto px-6">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-purple-500/10 border border-purple-500/20 mb-5">
            <FileText size={26} className="text-purple-400" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight mb-3">Terms of Service</h1>
          <p className="text-gray-400 font-medium max-w-xl mx-auto">
            These terms govern your use of The Arena ticketing platform. Please read them carefully before using our services.
          </p>
        </div>
        <div className="space-y-6">
          {SECTIONS.map(s => (
            <div key={s.title} className="bg-white/[0.02] border border-white/5 rounded-2xl px-6 py-5">
              <h2 className="text-white font-black text-sm uppercase tracking-wider mb-3">{s.title}</h2>
              <p className="text-gray-400 text-sm leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>
        <p className="text-center text-gray-600 text-xs mt-10 font-medium">
          Last updated: January 2025 · The Arena Ticketing Philippines
        </p>
      </div>
    </main>
  )
}
