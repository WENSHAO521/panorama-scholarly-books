/**
 * The imprint's official social accounts, as supplied by the publisher
 * (Huayang, 2026-12-04). Add an account here only when it is real and kept up.
 */
export type SocialAccount = {
  id: "x" | "facebook";
  url: string;
  label: { en: string; "zh-Hant": string; "zh-Hans": string };
};

export const socialAccounts: readonly SocialAccount[] = [
  {
    id: "facebook",
    url: "https://www.facebook.com/profile.php?id=61581396227968",
    label: { en: "Facebook", "zh-Hant": "Facebook 專頁", "zh-Hans": "Facebook 主页" },
  },
  {
    id: "x",
    url: "https://x.com/GroupSchol95504",
    label: { en: "X (Twitter)", "zh-Hant": "X（Twitter）", "zh-Hans": "X（Twitter）" },
  },
];
