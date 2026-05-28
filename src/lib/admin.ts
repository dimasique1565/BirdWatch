import { NextRequest } from "next/server";

export function isAdmin(request: NextRequest): boolean {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return false;
  const header = request.headers.get("x-admin-password");
  const cookie = request.cookies.get("admin_auth")?.value;
  return header === password || cookie === password;
}
