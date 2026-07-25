export const STORE = {
  name: "Sai Krupa Clothing Center",
  shortName: "Sai Krupa Clothing",
  founded: 2002,
  phone: "9398684978",
  phoneDisplay: "+91 93986 84978",
  addressLine1: "6/399, Naveen Chandra Complex, Upstair, Shop No: 13",
  addressLine2: "R.S. Road, Rajampet - 516115",
  city: "Rajampet",
  state: "Andhra Pradesh",
  pincode: "516115",
  /** Owner receives every order notification here */
  ownerEmail: "Thejaudhay@gmail.com",
  /** All online UPI payments go to this VPA */
  upiId: "9010333201@ybl",
  upiName: "Sai Krupa Clothing",
  get fullAddress() {
    return `${this.addressLine1}, ${this.addressLine2}`;
  },
  get yearsInBusiness() {
    return `20+ yrs`;
  },
  /** Simple owner gate — only this email may manage products */
  isOwnerEmail(email: string) {
    return email.trim().toLowerCase() === this.ownerEmail.toLowerCase();
  },
};

export const UPI_APPS = [
  { id: "phonepe", label: "PhonePe", color: "#5f259f" },
  { id: "gpay", label: "Google Pay", color: "#4285f4" },
  { id: "paytm", label: "Paytm", color: "#00baf2" },
  { id: "fampay", label: "FamPay", color: "#ff6b35" },
  { id: "supermoney", label: "SuperMoney", color: "#0d9488" },
  { id: "navi", label: "Navi UPI", color: "#1e3a5f" },
  { id: "bhim", label: "BHIM UPI", color: "#0b5fff" },
  { id: "other", label: "Other UPI App", color: "#7a1f2b" },
] as const;

export type UpiAppId = (typeof UPI_APPS)[number]["id"];
