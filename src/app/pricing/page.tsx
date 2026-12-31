import { Metadata } from 'next';
import Link from 'next/link';
import PricingCalculator from '../../components/PricingCalculator';
import DeploymentReviewCta from '../../components/DeploymentReviewCta';
import LaunchKitCta from '../../components/LaunchKitCta';

export const metadata: Metadata = {
  title: 'Pricing Calculator - FreeResend',
  description: 'Compare Resend and FreeResend costs for your email volume. The FreeResend software is free. You pay Amazon SES, your hosting and your upkeep.',
  openGraph: {
    title: 'Pricing Calculator - FreeResend',
    description: 'Compare Resend and FreeResend costs for your email volume. The FreeResend software is free. You pay Amazon SES, your hosting and your upkeep.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Pricing Calculator - FreeResend',
    description: 'Compare Resend and FreeResend costs for your email volume. The FreeResend software is free. You pay Amazon SES, your hosting and your upkeep.',
  },
};

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto py-12 px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Pricing <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Calculator</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Compare Resend and FreeResend costs for your email volume.
            The FreeResend software is free. You pay Amazon SES, your hosting and your upkeep.
          </p>
        </div>

        {/* Pricing Calculator */}
        <PricingCalculator />

        <div className="mt-12">
          <LaunchKitCta />
        </div>

        <div className="mt-8">
          <DeploymentReviewCta />
        </div>

        {/* Key Benefits */}
        <div className="mt-16 grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">💰</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No Platform Fee
            </h3>
            <p className="text-gray-600">
              The software is free. You pay Amazon SES rates, your hosting and your upkeep.
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">⚡</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Resend-Style API
            </h3>
            <p className="text-gray-600">
              Send email with the Resend SDK and your own server.
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🏠</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Complete Control
            </h3>
            <p className="text-gray-600">
              Self-hosted solution with your own AWS infrastructure and domain.
            </p>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-16 text-center bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Host It Yourself?
          </h2>
          <p className="text-xl text-blue-100 mb-6">
            The software is free and open source
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/"
              className="bg-white text-blue-600 px-8 py-3 rounded-lg hover:bg-gray-100 transition-colors font-semibold"
            >
              Try FreeResend Free
            </Link>
            <a
              href="https://github.com/eibrahim/freeresend"
              target="_blank"
              rel="noopener noreferrer"
              className="border-2 border-white text-white px-8 py-3 rounded-lg hover:bg-white hover:text-blue-600 transition-colors font-semibold"
            >
              View Documentation
            </a>
          </div>
        </div>

        {/* Technical Details */}
        <div className="mt-16 bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            How It Works
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Resend Pricing Tiers
              </h3>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>0 - 3,000 emails</span>
                  <span className="font-medium text-green-600">Free</span>
                </div>
                <div className="flex justify-between">
                  <span>3,001 - 50,000 emails</span>
                  <span className="font-medium">$20/month</span>
                </div>
                <div className="flex justify-between">
                  <span>50,001 - 100,000 emails</span>
                  <span className="font-medium">$35/month</span>
                </div>
                <div className="flex justify-between">
                  <span>100,001 - 200,000 emails</span>
                  <span className="font-medium">$160/month</span>
                </div>
                <div className="flex justify-between">
                  <span>200,001+ emails</span>
                  <span className="font-medium">$350+ /month</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                FreeResend Formula
              </h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <code className="text-sm text-gray-800 block mb-2">
                  Total Cost = (Volume ÷ 1,000) × SES Rate + Hosting + Maintenance + Platform Fee
                </code>
                <div className="text-xs text-gray-600 space-y-1">
                  <div>This is an estimate. AWS charges extra for attachment data.</div>
                  <div>These are the defaults. The calculator above lets you change all of them.</div>
                  <div>• Platform fee: $0, the software is free</div>
                  <div>• SES Rate: $0.10 per 1,000 emails</div>
                  <div>• Hosting: $15 a month, maintenance: $10 a month</div>
                  <div>• Linear pricing (no tier jumps)</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            Frequently Asked Questions
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Is FreeResend cheaper than Resend?
                </h3>
                <p className="text-gray-600 text-sm">
                  It depends on your volume. The software is free, and you pay AWS directly for Amazon SES.
                  Hosting and upkeep are your costs too. Enter your volume above, and check the current price on resend.com.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Does it work with the Resend SDK?
                </h3>
                <p className="text-gray-600 text-sm">
                  Yes, to send email. Set RESEND_BASE_URL to https://your-freeresend-domain.com/api before
                  your code loads the SDK, use your FreeResend API key, and give the recipients as a list and the sender as a plain address.
                  Every email goes out at once: scheduled sending and other parts of the Resend API are not included.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  What about deliverability?
                </h3>
                <p className="text-gray-600 text-sm">
                  FreeResend uses Amazon SES, which has excellent deliverability. 
                  You get the same infrastructure as major email services.
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Do I need AWS experience?
                </h3>
                <p className="text-gray-600 text-sm">
                  No! FreeResend handles SES setup automatically, including 
                  domain verification and DKIM configuration.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  What about support?
                </h3>
                <p className="text-gray-600 text-sm">
                  FreeResend is open source with community support.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Can I self-host it?
                </h3>
                <p className="text-gray-600 text-small">
                  Absolutely! FreeResend is designed for self-hosting with Docker, 
                  Vercel, or any Node.js hosting platform.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
