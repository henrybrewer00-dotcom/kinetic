import { redirect } from "next/navigation";

// Kinetic has no accounts. Old links land on the library, which lives in your browser.
export default function Page() {
  redirect("/library");
}
