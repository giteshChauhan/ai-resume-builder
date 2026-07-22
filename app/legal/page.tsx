import Link from 'next/link';

export const metadata = {
  title: 'Legal — AI Resume Builder',
};

export default function LegalPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Nav */}
      <header className="app-chrome bg-white border-b border-slate-200 px-6 py-3 flex items-center gap-4">
        <Link href="/" className="text-sm text-blue-600 hover:underline">← Back to Builder</Link>
        <span className="text-sm font-semibold text-slate-700">Legal</span>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-12 space-y-16">

        {/* Privacy Policy */}
        <section id="privacy">
          <h1 className="text-2xl font-bold mb-1">Privacy Policy</h1>
          <p className="text-xs text-slate-400 mb-6">Last updated: 12 May 2026</p>
          <div className="prose prose-sm max-w-none space-y-4 text-slate-700">
            <p>
              <strong>AI Resume Builder</strong> is designed with privacy as a first principle.
              We do not collect, store, transmit, or process any personal information on our servers.
            </p>
            <h3 className="font-semibold text-base">What we do NOT do</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>We do not run any backend servers that receive your resume data.</li>
              <li>We do not set any tracking cookies or use analytics SDKs.</li>
              <li>We do not share any data with third parties.</li>
              <li>We do not require account creation or login.</li>
            </ul>
            <h3 className="font-semibold text-base">What stays on your device</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                All resume data is stored exclusively in your browser&apos;s{' '}
                <code className="bg-slate-100 px-1 rounded">localStorage</code>. Clearing your browser
                data removes it permanently.
              </li>
              <li>
                AI features optionally use an API key you provide. That key is stored only in{' '}
                <code className="bg-slate-100 px-1 rounded">localStorage</code> and is sent directly
                from your browser to the LLM provider you chose — never through our servers.
              </li>
              <li>
                PDF export uses the browser&apos;s built-in print dialog — no data leaves your
                device.
              </li>
            </ul>
            <h3 className="font-semibold text-base">Third-party LLM providers</h3>
            <p>
              If you choose to use AI features and enter an API key, your resume text and job
              description are sent directly to the provider you select (e.g., OpenAI, Google,
              Anthropic). Their respective privacy policies apply to that data. We have no visibility
              into those requests.
            </p>
          </div>
        </section>

        {/* Terms of Service */}
        <section id="terms">
          <h2 className="text-2xl font-bold mb-1">Terms of Service</h2>
          <p className="text-xs text-slate-400 mb-6">Last updated: 12 May 2026</p>
          <div className="prose prose-sm max-w-none space-y-4 text-slate-700">
            <p>
              By using AI Resume Builder you agree to these terms. The service is provided &ldquo;as
              is&rdquo; without warranties of any kind.
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>You are solely responsible for the content of your resumes.</li>
              <li>
                You may not use the service for unlawful purposes or to generate misleading
                professional credentials.
              </li>
              <li>
                AI-generated suggestions are not guaranteed to be accurate. Always review content
                before submitting to employers.
              </li>
              <li>
                We reserve the right to modify or discontinue the service at any time without
                notice.
              </li>
            </ul>
            <p>
              These terms are governed by applicable law. If any provision is found unenforceable,
              the remaining provisions remain in full effect.
            </p>
          </div>
        </section>

        {/* Copyright */}
        <section id="copyright">
          <h2 className="text-2xl font-bold mb-1">Copyright &amp; Open Source</h2>
          <p className="text-xs text-slate-400 mb-6">Last updated: 12 May 2026</p>
          <div className="prose prose-sm max-w-none space-y-4 text-slate-700">
            <p>
              Copyright &copy; 2026 Gitesh Chauhan. The source code of AI Resume Builder is
              released under the{' '}
              <a
                href="https://opensource.org/licenses/MIT"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                MIT License
              </a>
              .
            </p>
            <p>
              You are free to use, copy, modify, merge, publish, distribute, sublicense, and/or
              sell copies of the software, provided the original copyright notice and this
              permission notice are included in all copies or substantial portions.
            </p>
            <p>
              Contributions are welcome via the{' '}
              <a
                href="https://github.com/giteshChauhan/ai-resume-builder"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                GitHub repository
              </a>
              . By submitting a pull request you agree that your contribution will be licensed
              under the same MIT License.
            </p>
            <h3 className="font-semibold text-base">Third-party libraries</h3>
            <p>
              This project uses open-source packages including Next.js, React, Zustand, Tailwind
              CSS, and Lucide Icons, each under their own respective licenses.
            </p>
          </div>
        </section>

        <footer className="app-chrome border-t border-slate-200 pt-6 text-xs text-slate-400">
          AI Resume Builder — open source, privacy-first, client-side only. Built by{' '}
          <a
            href="https://cognifixtechnologies.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 hover:text-blue-700"
          >
            Cognifix Technologies
          </a>
          .
        </footer>
      </div>
    </div>
  );
}
