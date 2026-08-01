const acknowledgementPattern = /^(?:(?:好(?:的|喔|哦|唷|啊|呀|哇|耶|啦|吧)?|嗯+|恩+|已?收到(?:了)?|了解(?:了)?|瞭解(?:了)?|明白(?:了)?|知道(?:了)?|沒(?:有)?問題(?:的)?|可以(?:的|啊|喔|哦)?|行(?:的)?|ok(?:ay)?|確認(?:收到)?|確定|謝謝(?:你|您)?|感謝(?:你|您)?|辛苦了))+$/i;

export function isCustomerAcknowledgementMessage(text: string) {
  const normalized = text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\p{P}\p{S}\s]+/gu, "");

  if (!normalized || normalized.length > 24) return false;
  return acknowledgementPattern.test(normalized);
}
