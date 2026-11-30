"use client";

/**
 * 관리자 화면의 클라이언트 측 가드 — 로그아웃·세션 만료 시 화면을 즉시 닫는다.
 * 접근 허용 여부는 서버 레이아웃(app/admin/layout.tsx)이 먼저 판단한다.
 */

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import AdminShell from "@/components/admin/AdminShell";

export default function AdminClientGate({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, loading, router]);

  if (loading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f9fafb]">
        <p className="text-sm text-[#9ca3af]">Loading...</p>
      </div>
    );
  }

  return <AdminShell>{children}</AdminShell>;
}
