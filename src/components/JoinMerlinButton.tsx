import { Go } from "@/components/links";
import { ROUTES } from "@/site";
import "./JoinMerlinButton.css";

interface JoinMerlinButtonProps {
  variant?: "hero" | "floating";
  label?: string;
}

/** The one warm call to action: a marigold pill that leads to the Kalki page. */
export function JoinMerlinButton({ variant = "hero", label = "Sponsor Kalki" }: JoinMerlinButtonProps) {
  const className =
    variant === "floating" ? "join-merlin-btn join-merlin-btn--floating" : "join-merlin-btn join-merlin-btn--hero";

  return (
    <Go to={ROUTES.kalki} className={className}>
      {label}
    </Go>
  );
}
