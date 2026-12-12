import Bitbit from "@/components/mascot/Bitbit";
import RainyNight from "./RainyNight";

/** Shown while the auth callback swaps the code for a session. */
export default function SigningIn({ message = "Signing you in…" }) {
  return (
    <RainyNight className="items-center justify-center gap-5 px-6 text-center">
      <Bitbit pose="carry" size="lg" alt="" rainy priority />
      <p role="status" className="font-heading text-xl font-semibold">
        {message}
      </p>
    </RainyNight>
  );
}
