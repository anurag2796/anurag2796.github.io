import { Go } from "@/components/links";
import "./JoinMerlinButton.css";

interface JoinMerlinButtonProps {
  variant?: "hero" | "floating";
}

export function JoinMerlinButton({ variant = "hero" }: JoinMerlinButtonProps) {
  const className =
    variant === "floating"
      ? "join-merlin-btn join-merlin-btn--floating"
      : "join-merlin-btn join-merlin-btn--hero";

  return (
    <Go
      to="/merlin"
      className={className}
      aria-label="Join Merlin"
    >
      <svg
        className="join-merlin-sparkle"
        viewBox="0 0 16 16"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M8 0.75L9.75 6.25L15.25 8L9.75 9.75L8 15.25L6.25 9.75L0.75 8L6.25 6.25L8 0.75Z" />
      </svg>
      <span>Join Merlin</span>
    </Go>
  );
}
