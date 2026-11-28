export const COLLECTIONS = {
  USERS: 'users',
  DEVICES: 'devices',
  PRIVATE: 'private',
  WEBHOOK_EVENTS: 'webhookEvents',
} as const;

export const PRIVATE_DOCS = {
  ENTITLEMENTS: 'entitlements',
} as const;

export const userDocPath = (uid: string) => `${COLLECTIONS.USERS}/${uid}`;
export const userDevicesCollectionPath = (uid: string) =>
  `${COLLECTIONS.USERS}/${uid}/${COLLECTIONS.DEVICES}`;
export const userDeviceDocPath = (uid: string, tokenId: string) =>
  `${COLLECTIONS.USERS}/${uid}/${COLLECTIONS.DEVICES}/${tokenId}`;
export const userPrivateEntitlementsPath = (uid: string) =>
  `${COLLECTIONS.USERS}/${uid}/${COLLECTIONS.PRIVATE}/${PRIVATE_DOCS.ENTITLEMENTS}`;
export const webhookEventDocPath = (eventId: string) => `${COLLECTIONS.WEBHOOK_EVENTS}/${eventId}`;
