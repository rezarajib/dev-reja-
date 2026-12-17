export interface ShopOwnerProfile {
  id: string;
  ownerName: string;
  shopName: string;
}

export interface OwnerSession {
  owners: ShopOwnerProfile[];
  activeOwnerId: string;
}

export interface OwnerSnapshot extends OwnerSession {
  error: string;
}
