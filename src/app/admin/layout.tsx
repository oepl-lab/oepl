/** 관리자 레이아웃 — 서버에서 관리자 여부를 확인한 뒤 클라이언트 가드로 감싼다 */

import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAdminSession } from "@/lib/auth/dal";
import AdminClientGate from "@/components/admin/AdminClientGate";

/*
 * 프록시(src/proxy.ts)는 "로그인했는가"만 보는 1차 관문이다. 이 레이아웃은 서버에서
 * "관리자인가"까지 확인해, 프록시가 우회되더라도 관리자 화면을 내보내지 않는다.
 * 데이터 읽기·쓰기는 여전히 API의 requireAdmin()과 Supabase RLS가 따로 막는다.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // 빌드 시 Supabase 환경변수가 없으면 getAdminSession()이 쿠키를 읽기 전에 끝나서,
  // "로그인으로 보내기"가 정적 페이지로 굳어 버린다. 항상 요청 시점에 판단하게 한다.
  await connection();
  const session = await getAdminSession();
  if (!session) redirect("/login?next=/admin");

  return <AdminClientGate>{children}</AdminClientGate>;
}
