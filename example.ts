function isEligibleForDiscount(item: any) {
  if (item.price > 100 && item.quantity > 2) {
    return true;
  } else {
    return false;
  }
}