export {
  getCurrentUser,
  getSession,
  signInWithEmail,
  signOut,
  signUpWithEmail,
} from "./auth";
export { supabase } from "./client";
export type {
  Database,
  GarmentRow,
  OutfitFeedbackRow,
  OutfitRow,
} from "./database.types";
