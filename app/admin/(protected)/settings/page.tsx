import { Button } from '@/components/ui/button'

export default function SettingsPage() {
  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold text-solen-black">Settings</h1>
        <p className="mt-1 font-ui text-sm text-solen-grey">
          Configure your store settings
        </p>
      </div>

      {/* Store Information */}
      <div className="rounded-lg border border-solen-grey/20 bg-white p-6 space-y-4">
        <h2 className="font-heading text-xl font-bold text-solen-black">
          Store Information
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-ui text-sm font-medium text-solen-black mb-1">
              Store Name
            </label>
            <input
              type="text"
              defaultValue="THRIFTKICKS"
              className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
            />
          </div>

          <div>
            <label className="block font-ui text-sm font-medium text-solen-black mb-1">
              Contact Email
            </label>
            <input
              type="email"
              defaultValue="hello@thriftkicks.com"
              className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
            />
          </div>
        </div>

        <div>
          <label className="block font-ui text-sm font-medium text-solen-black mb-1">
            Store Address
          </label>
          <textarea
            rows={3}
            defaultValue="Karachi, Pakistan"
            className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
          />
        </div>

        <Button variant="primary" size="md">
          Save Store Information
        </Button>
      </div>

      {/* Email Settings */}
      <div className="rounded-lg border border-solen-grey/20 bg-white p-6 space-y-4">
        <h2 className="font-heading text-xl font-bold text-solen-black">
          Email Settings
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-ui text-sm font-medium text-solen-black mb-1">
              From Name
            </label>
            <input
              type="text"
              defaultValue="THRIFTKICKS"
              className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
            />
          </div>

          <div>
            <label className="block font-ui text-sm font-medium text-solen-black mb-1">
              Resend API Key
            </label>
            <input
              type="password"
              placeholder="re_••••••••••••••"
              className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
            />
          </div>
        </div>

        <Button variant="primary" size="md">
          Save Email Settings
        </Button>
      </div>

      {/* Payment Settings */}
      <div className="rounded-lg border border-solen-grey/20 bg-white p-6 space-y-4">
        <h2 className="font-heading text-xl font-bold text-solen-black">
          Payment Settings
        </h2>

        <div>
          <label className="block font-ui text-sm font-medium text-solen-black mb-1">
            Safepay Environment
          </label>
          <select className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black">
            <option value="sandbox">Sandbox (Testing)</option>
            <option value="live">Live (Production)</option>
          </select>
        </div>

        <Button variant="primary" size="md">
          Save Payment Settings
        </Button>
      </div>
    </div>
  )
}
