/** 레코드 ID 헬퍼 — 신규 ID 판별 및 로컬 ID 채번 */

/** 새 레코드 — DB insert 시 자동 번호 부여 */
export const NEW_ID = 0;

export function isNewId(id: number): boolean {
  return id === NEW_ID;
}

/** localStorage용 — 기존 목록에서 다음 번호 */
export function nextLocalId(items: { id: number }[]): number {
  return items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}
