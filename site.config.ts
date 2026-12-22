/**
 * 公開 GitHub repository 的圖片來源。
 * scripts/sync-galleries.mjs 在每次建置時讀這三項，掃描 images/ 資料夾，
 * 自動產生圖片集清單；新增圖片只需 push 檔案，不需改程式或 JSON。
 */
export const githubImages = {
  owner: 'DuCJ-creator',
  repo: 'gaoyou-FRP',
  branch: 'main',
} as const;
