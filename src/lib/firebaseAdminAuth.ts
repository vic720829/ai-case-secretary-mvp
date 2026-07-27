import { getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getAdminDb } from "@/lib/firebaseAdmin";

export function getAdminAuth() {
  if (!getApps().length) {
    getAdminDb();
  }

  return getAuth();
}
