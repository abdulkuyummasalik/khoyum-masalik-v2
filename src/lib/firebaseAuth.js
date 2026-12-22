import { getAuth } from "firebase/auth";
import { app } from "./firebase";

// Hanya diimpor oleh route admin/login (chunk terpisah) agar Auth tidak ikut bundle publik.
export const auth = getAuth(app);
