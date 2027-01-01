import type { SdkOperation } from './sdk-operations';

export interface SdkMethodDoc {
  /** What the method does, in one short clause. */
  summary: string;
  /** What a successful call returns. */
  returns: string;
  /** Generated request-body model name, when the method takes a body. */
  bodyType?: string;
}

/**
 * Partner-facing method notes, keyed by OpenAPI operationId.
 * Summaries match OpenRoamHQ/openroam-sdks `sdks/typescript/src/client.ts`.
 */
export const sdkMethodDocs: Record<string, SdkMethodDoc> = {
  accountGetServices: {
    summary: 'List the products enabled for your account',
    returns: 'each product and whether it is enabled',
  },
  activitiesGetPlaces: {
    summary: 'Find activity places',
    returns: 'matching places',
  },
  activitiesGetCatalog: {
    summary: 'Activity catalog',
    returns: 'a page of activities',
  },
  activitiesGetActivity: {
    summary: 'Get an activity',
    returns: 'the activity',
  },
  activitiesSearch: {
    summary: 'Search activities',
    returns: 'matching activities and offers',
    bodyType: 'ActivitySearchRequest',
  },
  activitiesQuote: {
    summary: 'Quote activities',
    returns: 'the current price',
    bodyType: 'ActivityOrderRequest',
  },
  activitiesCreateOrder: {
    summary: 'Order activities',
    returns: 'the accepted order',
    bodyType: 'ActivityOrderRequest',
  },
  airtimeCatalog: {
    summary: 'List airtime catalog pages',
    returns: 'catalog items and a cursor for the next page',
  },
  airtimeSearch: {
    summary: 'Search airtime offers for a phone number',
    returns: 'matching offers',
  },
  airtimeLookupNumber: {
    summary: 'Look up the carrier for a phone number',
    returns: 'the detected network',
  },
  airtimeGetOperators: {
    summary: 'List airtime operators in a country',
    returns: 'operator summaries',
  },
  airtimeGetOperator: {
    summary: 'Get one airtime operator and its offers',
    returns: 'the operator',
  },
  airtimeQuote: {
    summary: 'Quote an airtime purchase without charging',
    returns: 'the current price',
    bodyType: 'AirtimeOrderRequest',
  },
  airtimeCreateOrder: {
    summary: 'Order airtime',
    returns: 'the accepted order',
    bodyType: 'AirtimeOrderRequest',
  },
  browserSessionsCreate: {
    summary: 'Mint a short-lived browser session token',
    returns: 'token, expiry and site URL',
    bodyType: 'BrowserSessionCreateRequest',
  },
  browserSessionsRevoke: {
    summary: 'Revoke browser sessions for a site',
    returns: 'confirmation that sessions were revoked',
    bodyType: 'BrowserSessionRevokeRequest',
  },
  checkoutsGetById: {
    summary: 'Get a checkout',
    returns: 'the checkout',
  },
  checkoutsConfirm: {
    summary: 'Confirm a checkout payment with a site confirmation key',
    returns: 'the confirmed checkout',
    bodyType: 'CheckoutConfirmRequest',
  },
  checkoutsFail: {
    summary: 'Report a failed checkout payment with a site confirmation key',
    returns: 'the failed checkout',
    bodyType: 'CheckoutFailRequest',
  },
  commonGetCountries: {
    summary: 'List countries',
    returns: 'the country list',
  },
  commonGetMobileNetworks: {
    summary: 'List mobile networks',
    returns: 'networks, optionally filtered by country or MCC',
  },
  currenciesGetAll: {
    summary: 'List supported currencies',
    returns: 'currencies and rates',
  },
  esimsSearch: {
    summary: 'Search eSIM destinations and offers',
    returns: 'destinations with offers and pagination',
  },
  esimsGetDestinations: {
    summary: 'List eSIM destinations',
    returns: 'destination summaries',
  },
  esimsGetDestination: {
    summary: 'Get one eSIM destination and its offers',
    returns: 'the destination',
  },
  esimsGetCatalog: {
    summary: 'List the eSIM catalog',
    returns: 'catalog items and a cursor for the next page',
  },
  esimsGetCompatibleDevices: {
    summary: 'List devices that can install an eSIM',
    returns: 'an unpaged device list',
  },
  esimsCreateOrder: {
    summary: 'Order eSIMs',
    returns: 'the accepted order',
    bodyType: 'EsimOrderRequest',
  },
  esimsQuote: {
    summary: 'Quote an eSIM purchase without charging',
    returns: 'the current price',
    bodyType: 'EsimOrderRequest',
  },
  esimsGetEsim: {
    summary: 'Get an eSIM profile you own',
    returns: 'the profile',
  },
  esimsGetUsage: {
    summary: 'Get current eSIM data usage',
    returns: 'the latest usage',
  },
  esimsGetUsageDetails: {
    summary: 'Get eSIM usage by day',
    returns: 'daily usage',
  },
  esimsGetUsageHistory: {
    summary: 'List eSIM usage history',
    returns: 'usage readings and pagination',
  },
  esimsGetStatusEvents: {
    summary: 'List eSIM status events',
    returns: 'status events and pagination',
  },
  esimsGetLocationEvents: {
    summary: 'List eSIM location events',
    returns: 'location events and pagination',
  },
  esimsProvision: {
    summary: 'Provision a deferred eSIM',
    returns: 'the provisioned profile',
    bodyType: 'EsimProvisioningRequest',
  },
  esimsSendSms: {
    summary: 'Send an SMS to an eSIM',
    returns: 'the send result',
    bodyType: 'EsimSmsRequest',
  },
  flightsGetPlaces: {
    summary: 'Find airports and cities for flight search',
    returns: 'matching places',
  },
  flightsSearch: {
    summary: 'Search flight offers',
    returns: 'offers for the requested slices',
    bodyType: 'FlightSearchRequest',
  },
  flightsQuote: {
    summary: 'Quote a flight purchase without charging',
    returns: 'the current price',
    bodyType: 'FlightOrderRequest',
  },
  flightsCreateOrder: {
    summary: 'Order flights',
    returns: 'the accepted order',
    bodyType: 'FlightOrderRequest',
  },
  flightsGetSeatMap: {
    summary: 'Get the seat map for a flight offer',
    returns: 'the seat map',
  },
  giftCardsGetCategories: {
    summary: 'List gift card categories',
    returns: 'the category list',
  },
  giftCardsSearch: {
    summary: 'Search gift cards',
    returns: 'matching cards and pagination',
  },
  giftCardsGetCatalog: {
    summary: 'List the gift card catalog',
    returns: 'catalog items and a cursor for the next page',
  },
  giftCardsGetCard: {
    summary: 'Get one gift card',
    returns: 'the card and its amounts',
  },
  giftCardsCreateOrder: {
    summary: 'Order gift cards',
    returns: 'the accepted order',
    bodyType: 'GiftCardOrderRequest',
  },
  giftCardsQuote: {
    summary: 'Quote a gift card purchase without charging',
    returns: 'the current price',
    bodyType: 'GiftCardOrderRequest',
  },
  hotelsSearch: {
    summary: 'Search hotel rates',
    returns: 'matching hotels and offers',
    bodyType: 'HotelSearchRequest',
  },
  hotelsGetProperty: {
    summary: 'Get a hotel',
    returns: 'the hotel',
  },
  hotelsGetPropertyPriceCalendar: {
    summary: 'Get a hotel price calendar',
    returns: 'indicative cheapest prices per check-in date',
  },
  hotelsGetDestinations: {
    summary: 'Search hotel destinations',
    returns: 'matching destinations',
  },
  hotelsGetAmenityCatalog: {
    summary: 'List hotel amenities',
    returns: 'the amenity catalog',
  },
  hotelsGetCatalogFiles: {
    summary: 'Get hotel catalog export files',
    returns: 'file URLs',
  },
  hotelsQuote: {
    summary: 'Quote a hotel booking without charging',
    returns: 'the current price',
    bodyType: 'HotelOrderRequest',
  },
  hotelsCreateOrder: {
    summary: 'Book hotels',
    returns: 'the accepted order',
    bodyType: 'HotelOrderRequest',
  },
  orderItemsGetById: {
    summary: 'Get an order item you own',
    returns: 'the item',
  },
  orderItemsListItemChanges: {
    summary: 'List changes on one order item',
    returns: 'changes and a cursor',
  },
  orderItemsChange: {
    summary: 'Request or confirm a change to an order item',
    returns: 'the change',
    bodyType: 'OrderItemChangeRequest',
  },
  orderItemsListPartnerChanges: {
    summary: 'List changes across your orders',
    returns: 'changes and a cursor',
  },
  orderItemsGetChange: {
    summary: 'Get one order-item change',
    returns: 'the change',
  },
  orderItemsCancellation: {
    summary: 'Quote or confirm cancellation of an order item',
    returns: 'the cancellation quote or result',
    bodyType: 'OrderItemCancellationRequest',
  },
  orderItemsReportTravellerRefund: {
    summary: 'Report the total refunded to a traveller for an item',
    returns: 'the recorded total',
    bodyType: 'TravellerRefundReportRequest',
  },
  ordersGetAll: {
    summary: 'List orders',
    returns: 'orders and pagination',
  },
  ordersCreateOrder: {
    summary: 'Place a mixed order',
    returns: 'the accepted order',
    bodyType: 'MixedOrderRequest',
  },
  ordersGetById: {
    summary: 'Get an order you own',
    returns: 'the order',
  },
  ordersQuoteOrder: {
    summary: 'Quote a mixed order without charging',
    returns: 'the current price',
    bodyType: 'MixedOrderRequest',
  },
  ordersGetFulfillmentStatus: {
    summary: 'Get delivery status for every item on an order',
    returns: 'fulfillment status',
  },
  ordersResendEmail: {
    summary: 'Resend a traveller email for an order',
    returns: 'the resend result',
    bodyType: 'OrderEmailResendRequest',
  },
  utilitySearch: {
    summary: 'Search billers',
    returns: 'matching billers and pagination',
  },
  utilityGetBiller: {
    summary: 'Get a biller',
    returns: 'the biller',
  },
  utilityGetCatalog: {
    summary: 'List the utility catalog',
    returns: 'catalog items and a cursor for the next page',
  },
  utilityCreateOrder: {
    summary: 'Pay a utility bill',
    returns: 'the accepted order',
    bodyType: 'UtilityOrderRequest',
  },
  utilityQuote: {
    summary: 'Quote a utility payment without charging',
    returns: 'the current price',
    bodyType: 'UtilityOrderRequest',
  },
  walletsGetAll: {
    summary: 'List wallets',
    returns: 'your wallets',
  },
  walletsCreate: {
    summary: 'Create a wallet',
    returns: 'the new wallet',
    bodyType: 'WalletCreateRequest',
  },
  walletsGetById: {
    summary: 'Get a wallet',
    returns: 'the wallet',
  },
  walletsUpdate: {
    summary: 'Update a wallet',
    returns: 'the wallet',
    bodyType: 'WalletUpdateRequest',
  },
  walletsSelect: {
    summary: 'Set a wallet as the default',
    returns: 'the selected wallet',
  },
  walletsTransfer: {
    summary: 'Transfer between wallets',
    returns: 'the transfer',
    bodyType: 'WalletTransferRequest',
  },
  walletsGetTransactions: {
    summary: 'List wallet transactions',
    returns: 'transactions and pagination',
  },
  loyaltyProgramsGetAll: {
    summary: 'List your loyalty programs',
    returns: 'the programs',
  },
  loyaltyProgramsGetById: {
    summary: 'Get a loyalty program',
    returns: 'the program',
  },
  loyaltyMembersGetAll: {
    summary: 'List loyalty members',
    returns: 'members and pagination',
  },
  loyaltyMembersEnrol: {
    summary: 'Enrol a traveller in a loyalty program',
    returns: 'the member',
    bodyType: 'LoyaltyMemberEnrolmentRequest',
  },
  loyaltyMembersSearch: {
    summary: 'Find a loyalty member by email or your reference',
    returns: 'the member',
    bodyType: 'LoyaltyMemberSearchRequest',
  },
  loyaltyMembersGetById: {
    summary: 'Get a loyalty member',
    returns: 'the member and balances',
  },
  loyaltyMembersGetEntries: {
    summary: 'List a member\'s ledger entries',
    returns: 'entries and pagination',
  },
  loyaltyEntriesGetAll: {
    summary: 'List loyalty ledger entries',
    returns: 'entries and a cursor',
  },
  loyaltyEntriesReverse: {
    summary: 'Reverse a sale earn or give back a redemption',
    returns: 'the reversal entry',
    bodyType: 'LoyaltyEntryReversalRequest',
  },
  loyaltyRedemptionsCreate: {
    summary: 'Take a member\'s points for a reward you deliver',
    returns: 'the redemption entry',
    bodyType: 'LoyaltyRedemptionRequest',
  },
  loyaltyRedemptionsCheck: {
    summary: 'Check whether a member can redeem units now',
    returns: 'whether they can redeem and available units',
    bodyType: 'LoyaltyRedemptionCheckRequest',
  },
  loyaltySalesRecord: {
    summary: 'Record a sale so a member earns on it',
    returns: 'the earn entry',
    bodyType: 'LoyaltySaleRequest',
  },
  promoCodesGetAll: {
    summary: 'List a site\'s promo codes',
    returns: 'the codes',
  },
  promoCodesCreate: {
    summary: 'Create a promo code on a site',
    returns: 'the code',
    bodyType: 'PromoCodeCreateRequest',
  },
  promoCodesGetById: {
    summary: 'Get a promo code',
    returns: 'the code',
  },
  promoCodesUpdate: {
    summary: 'Replace a promo code\'s terms',
    returns: 'the code',
    bodyType: 'PromoCodeUpdateRequest',
  },
  promoCodesDelete: {
    summary: 'Delete a promo code',
    returns: 'nothing (HTTP 204)',
  },
  promoCodesActivate: {
    summary: 'Turn a promo code on',
    returns: 'the code',
  },
  promoCodesDeactivate: {
    summary: 'Turn a promo code off',
    returns: 'the code',
  },
};

export function methodDoc(operation: SdkOperation): SdkMethodDoc {
  return (
    sdkMethodDocs[operation.operationId] ?? {
      summary: `${operation.resource}.${operation.name}`,
      returns: 'the API response',
    }
  );
}

/** One short explanation: what it does, required inputs, what it returns. */
export function methodExplanation(operation: SdkOperation, style: 'markdown' | 'plain' = 'markdown'): string {
  const wrap = (name: string) => (style === 'markdown' ? `\`${name}\`` : name);
  const doc = methodDoc(operation);
  const inputs: string[] = [];
  if (operation.pathParams.length > 0) {
    inputs.push(operation.pathParams.map(wrap).join(', '));
  }
  if (operation.query === 'required') inputs.push('a query');
  else if (operation.query === 'optional') inputs.push('an optional query');
  if (operation.body === 'required') inputs.push('a request body');
  else if (operation.body === 'optional') inputs.push('an optional body');
  if (operation.idempotency) inputs.push('an optional idempotency key');

  const inputText = inputs.length > 0 ? ` Pass ${joinAnd(inputs)}.` : '';
  return `${doc.summary}.${inputText} Returns ${doc.returns}.`;
}

function joinAnd(parts: string[]): string {
  if (parts.length === 1) return parts[0] ?? '';
  if (parts.length === 2) return `${parts[0]} and ${parts[1]}`;
  return `${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}`;
}

export function queryTypeName(operation: SdkOperation): string {
  return `${pascal(operation.resource)}${pascal(operation.name)}Query`;
}

export function pascal(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function snake(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/-/g, '_')
    .toLowerCase();
}

export function snakeKey(key: string): string {
  const converted = snake(key);
  return converted === 'from' ? 'from_' : converted;
}

export type SdkSampleLanguage = 'ts' | 'python' | 'go' | 'php' | 'java' | 'csharp' | 'dart' | 'ruby';

/** One-line call shape for Markdown copies, matching each SDK's public client. */
export function sdkCallLabelFor(language: SdkSampleLanguage, operation: SdkOperation): string {
  const args = [
    ...operation.pathParams,
    ...(operation.query !== 'none' ? ['query'] : []),
    ...(operation.body !== 'none' ? ['body'] : []),
    ...(operation.idempotency ? ['options'] : []),
  ];
  const joined = args.join(', ');
  switch (language) {
    case 'ts':
      return `openroam.${operation.resource}.${operation.name}(${joined})`;
    case 'python':
      return `openroam.${snake(operation.resource)}.${snake(operation.name)}(${joined === '' ? '' : '...'})`;
    case 'go':
      return `client.${pascal(operation.resource)}.${pascal(operation.name)}(ctx${joined === '' ? '' : `, ${joined}`})`;
    case 'php':
      return `$openroam->${operation.resource}->${operation.name}(${joined})`;
    case 'java':
      return `openroam.${operation.resource}().${operation.name}(${joined})`;
    case 'csharp':
      return `openroam.${pascal(operation.resource)}.${pascal(operation.name)}Async(${joined})`;
    case 'dart':
      return `openroam.${operation.resource}.${operation.name}(${joined})`;
    case 'ruby':
      return `openroam.${snake(operation.resource)}.${snake(operation.name)}(${joined === '' ? '' : '...'})`;
    default: {
      const exhaustive: never = language;
      return exhaustive;
    }
  }
}
