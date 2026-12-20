/**
 * Reusable RevenueCat helper. Copy this file into future apps: only app.json "extra.revenueCat" changes.
 *
 * Until RevenueCat API keys are added to app.json, the app runs in TEST MODE: buying Pro just
 * switches Pro on, with no payment. This lets the whole app be tested before the store accounts exist.
 */
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import Purchases, { PACKAGE_TYPE, type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';

type RCConfig = { androidApiKey?: string; iosApiKey?: string; entitlement?: string };
const cfg: RCConfig = (Constants.expoConfig?.extra?.revenueCat as RCConfig) ?? {};
const ENTITLEMENT = cfg.entitlement || 'pro';
const apiKey = Platform.OS === 'android' ? cfg.androidApiKey : Platform.OS === 'ios' ? cfg.iosApiKey : undefined;

/** True until real RevenueCat keys are added. */
export const TEST_MODE = !apiKey;

export type PlanId = 'yearly' | 'monthly' | 'lifetime';
export type PlanPrices = Partial<Record<PlanId, string>>;

let configured = false;
const packages: Partial<Record<PlanId, PurchasesPackage>> = {};

const hasPro = (info: CustomerInfo) => !!info.entitlements.active[ENTITLEMENT];

/** Start RevenueCat. Calls onChange whenever the person's Pro status changes. */
export async function initPurchases(onChange: (pro: boolean) => void) {
  if (TEST_MODE || configured) return;
  try {
    Purchases.configure({ apiKey: apiKey! });
    configured = true;
    Purchases.addCustomerInfoUpdateListener((info) => onChange(hasPro(info)));
    onChange(hasPro(await Purchases.getCustomerInfo()));
  } catch {
    // Offline or not set up yet: keep the last known status.
  }
}

/** Store prices in the person's own currency, when available. */
export async function loadPrices(): Promise<PlanPrices> {
  if (TEST_MODE || !configured) return {};
  try {
    const offerings = await Purchases.getOfferings();
    const current = offerings.current;
    if (!current) return {};
    const map: Partial<Record<PACKAGE_TYPE, PlanId>> = {
      [PACKAGE_TYPE.ANNUAL]: 'yearly',
      [PACKAGE_TYPE.MONTHLY]: 'monthly',
      [PACKAGE_TYPE.LIFETIME]: 'lifetime',
    };
    const prices: PlanPrices = {};
    for (const p of current.availablePackages) {
      const id = map[p.packageType];
      if (id) {
        packages[id] = p;
        prices[id] = p.product.priceString;
      }
    }
    return prices;
  } catch {
    return {};
  }
}

export type BuyResult = 'pro' | 'cancelled' | 'error';

export async function buy(plan: PlanId): Promise<BuyResult> {
  if (TEST_MODE) return 'pro';
  try {
    if (!packages[plan]) await loadPrices();
    const pkg = packages[plan];
    if (!pkg) return 'error';
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return hasPro(customerInfo) ? 'pro' : 'error';
  } catch (e) {
    return (e as { userCancelled?: boolean })?.userCancelled ? 'cancelled' : 'error';
  }
}

export async function restore(): Promise<boolean | null> {
  if (TEST_MODE) return null;
  try {
    return hasPro(await Purchases.restorePurchases());
  } catch {
    return false;
  }
}
