import { EXIT } from '../constants.js';
import { agentContext } from '../config.js';
import { commandHelp } from '../help.js';
import { apiDetail, httpJson } from '../http.js';
import { fail, stripControlChars } from '../util.js';

// A hosted Stripe Checkout page: nothing else is ever printed as the link.
// The host is stripe.com or a subdomain of it, never a name that merely ends in it.
const CHECKOUT_URL = /^https:\/\/(?:[a-z0-9-]+\.)*stripe\.com\/[\x21-\x7e]+$/;

// `pingroom pro --monthly|--yearly`: a Stripe payment link that starts
// PingRoom Pro for the human who connected this CLI. Nothing is charged here.
export async function pro(args) {
  if (args.help) { process.stdout.write(`${commandHelp('pro')}\n`); return EXIT.OK; }
  if (args._.length) fail('pro takes no positional argument: pingroom pro --monthly or pingroom pro --yearly', EXIT.USAGE);
  if (args.monthly && args.yearly) fail('choose one of --monthly or --yearly', EXIT.USAGE);
  if (!args.monthly && !args.yearly) fail('choose a plan: pingroom pro --monthly or pingroom pro --yearly', EXIT.USAGE);
  const interval = args.yearly ? 'yearly' : 'monthly';
  const body = { interval };
  if (args.user !== undefined) {
    const user = String(args.user).trim();
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(user)) fail('--user takes the public User ID of the connected account', EXIT.USAGE);
    body.user_id = user;
  }

  const { token, apiBase } = agentContext(args);
  const { res, json, error } = await httpJson('POST', `${apiBase}/api/agent/billing/checkout-link`, {
    headers: { Authorization: `Bearer ${token}` }, body, soft: true,
  });
  // Safe to run again: the API returns the open link, it never makes a second.
  if (error || !res) fail('could not reach PingRoom for a payment link. Run the command again.');
  if (!res.ok) {
    const detail = apiDetail(res, {
      message: stripControlChars(json?.errors?.interval?.[0] ?? json?.message ?? json?.error ?? `HTTP ${res.status}`),
      code: typeof json?.code === 'string' ? stripControlChars(json.code) : undefined,
    });
    fail(`no payment link: ${detail}`);
  }
  if (typeof json?.url !== 'string' || !CHECKOUT_URL.test(json.url) || json.interval !== interval) {
    fail('could not read a payment link from the API response. Run the command again.');
  }

  const text = (value) => (typeof value === 'string' ? stripControlChars(value) : null);
  const link = {
    url: json.url,
    interval,
    price: text(json.price),
    currency: text(json.currency),
    expires_at: text(json.expires_at),
    is_pro: json.is_pro === true,
  };
  if (args.json) process.stdout.write(`${JSON.stringify(link)}\n`);
  else {
    const price = link.price ? ` (${link.price} per ${interval === 'yearly' ? 'year' : 'month'})` : '';
    const until = link.expires_at ? ` The link works until ${link.expires_at}.` : '';
    process.stdout.write(`${link.url}\n`);
    process.stderr.write(`Open the link to pay for PingRoom Pro${price}. Pro starts for the connected account once the payment goes through.${until}\n`);
  }
  return EXIT.OK;
}
