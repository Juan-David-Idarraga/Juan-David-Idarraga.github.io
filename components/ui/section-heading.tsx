import type { ReactNode } from "react";
import { FigureSlot } from "@/components/particle-field";
import type { FigureName } from "@/lib/particle-figures";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: ReactNode;
  figure?: FigureName;
};

export function SectionHeading({ eyebrow, title, description, figure }: SectionHeadingProps) {
  return (
    <div className={`section-heading${figure ? " section-heading--figure" : ""}`}>
      <span className="section-kicker">{eyebrow}<span aria-hidden="true" /></span>
      <div className="section-heading__copy">
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </div>
      {figure ? <FigureSlot name={figure} /> : null}
    </div>
  );
}
