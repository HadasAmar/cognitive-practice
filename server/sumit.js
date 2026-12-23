// A small client for the SUMIT API (card payments and receipts). Docs: https://developers.sumit.co.il
// The keys come from .env (SUMIT_COMPANY_ID, SUMIT_API_KEY) and never leave the server.
const API = "https://api.sumit.co.il";
const TIMEOUT_MS = 20_000;
const PAGE_SIZE = 1000;
const MAX_PAGES = 20;
const DAY_MS = 24 * 3600 * 1000;

function credentials() {
  const CompanyID = Number(String(process.env.SUMIT_COMPANY_ID || "").trim());
  const APIKey = String(process.env.SUMIT_API_KEY || "").trim();
  return Number.isInteger(CompanyID) && CompanyID > 0 && APIKey ? { CompanyID, APIKey } : null;
}

const sumitConfigured = () => credentials() !== null;

// Errors name the endpoint and SUMIT's message, never the key.
// SUMIT did not answer (network, time, a server error). Not the same as SUMIT saying there is no such payment.
class SumitUnavailable extends Error {}

async function call(path, body) {
  const Credentials = credentials();
  if (!Credentials) throw new Error("SUMIT is not configured");
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, Credentials }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    throw new SumitUnavailable(`SUMIT ${path}: ${error.message}`);
  }
  if (!res.ok) throw new SumitUnavailable(`SUMIT ${path}: HTTP ${res.status}`);
  const json = await res.json();
  if ((json.Status !== 0 && json.Status !== "Success") || !json.Data) {
    throw new Error(`SUMIT ${path}: ${json.UserErrorMessage || `status ${json.Status}`}`);
  }
  return json.Data;
}

// The SUMIT customer for one of our accounts: found by our id, or created.
async function resolveCustomer({ id, name, email }) {
  const { CustomerID } = await call("/accounting/customers/create/", {
    Details: { Name: name || email, EmailAddress: email, ExternalIdentifier: `testtay-${id}`, SearchMode: 2 /* ExternalIdentifier */ },
  });
  if (!Number.isInteger(CustomerID) || CustomerID <= 0) throw new Error("SUMIT returned no customer");
  return CustomerID;
}

// SUMIT's hosted payment page. The receipt is emailed to the buyer.
async function beginPayment({ customerId, orderId, amount, item, description, email, successUrl, cancelUrl, ipnUrl, header }) {
  const { RedirectURL } = await call("/billing/payments/beginredirect/", {
    Customer: { ID: customerId },
    // One fixed catalog name, so every purchase does not create a new item. What changes goes in the line's description.
    Items: [{ Item: { Name: item, SearchMode: 3 /* Name */ }, Description: description, Quantity: 1, UnitPrice: amount, Currency: 0 /* ILS */ }],
    VATIncluded: true,
    Header: header,
    RedirectURL: successUrl,
    CancelRedirectURL: cancelUrl,
    ExternalIdentifier: orderId,
    MaximumPayments: 0, // no installments
    // beginredirect has no SendDocumentByEmail; this is the matching field.
    SendUpdateByEmailAddress: email,
    UpdateOrganizationOnSuccess: true,
    PreventSavingPaymentMethod: true,
    // Only in SUMIT's example, not in the field list. The notice only starts a check against payments/get.
    ...(ipnUrl ? { IPNURL: ipnUrl } : {}),
  });
  if (!String(RedirectURL || "").startsWith("https://")) throw new Error("SUMIT returned no payment page");
  return RedirectURL;
}

async function getPayment(paymentId) {
  return (await call("/billing/payments/get/", { PaymentID: paymentId })).Payment || null;
}

// Payments from `from` until now. valid: true for approved ones, false for declined ones.
async function listPayments(from, valid = true) {
  const payments = [];
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const data = await call("/billing/payments/list/", {
      // A day on each side, so a time zone gap never drops a payment.
      Date_From: new Date(from.getTime() - DAY_MS).toISOString(),
      Date_To: new Date(Date.now() + DAY_MS).toISOString(),
      Valid: valid,
      StartIndex: page * PAGE_SIZE,
    });
    payments.push(...(data.Payments || []));
    if (!data.HasNextPage) break;
  }
  return payments;
}

module.exports = { sumitConfigured, resolveCustomer, beginPayment, getPayment, listPayments, SumitUnavailable };
