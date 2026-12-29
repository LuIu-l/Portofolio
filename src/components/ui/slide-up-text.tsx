"use client";

import * as React from "react";
import { type Transition, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface SlideUpTextProps {
  children: string;
  split?: "words" | "lines";
  className?: string;
  delay?: number;
  stagger?: number;
  transition?: Transition;
  inView?: boolean;
  once?: boolean;
  onStart?: () => void;
}

function SlideUpTextInner({
  children,
  split = "lines",
  className,
  delay = 0,
  stagger = 0.03,
  transition,
  inView = true,
  once = true,
  onStart,
}: SlideUpTextProps) {
  const shouldReduceMotion = useReducedMotion();

  const items = React.useMemo(() => {
    if (split === "lines") {
      return children.split("\n");
    }
    return children.split(" ");
  }, [children, split]);

  const baseTransition: Transition = React.useMemo(
    () =>
      transition ?? {
        duration: 0.42,
        ease: [0.22, 1, 0.36, 1],
      },
    [transition]
  );

  if (shouldReduceMotion) {
    return (
      <span className={cn("inline-block", className)}>
        {items.map((item, i) => (
          <React.Fragment key={`${item}-${i}`}>
            <span className={split === "lines" ? "block" : "inline-block"}>
              {item}
            </span>
            {split === "words" && i < items.length - 1 ? " " : null}
          </React.Fragment>
        ))}
      </span>
    );
  }

  return (
    <motion.span
      className={cn("inline-block", className)}
      initial="hidden"
      whileInView={inView ? "visible" : undefined}
      animate={!inView ? "visible" : undefined}
      viewport={{ once, amount: "some" }}
      onViewportEnter={inView ? onStart : undefined}
      onAnimationStart={!inView ? onStart : undefined}
    >
      {items.map((item, i) => (
        <React.Fragment key={`${item}-${i}`}>
          <span
            className={cn(
              "overflow-hidden align-bottom",
              split === "lines" ? "block" : "inline-block"
            )}
          >
            <motion.span
              className="inline-block"
              variants={{
                hidden: { y: "100%" },
                visible: { y: "0%" },
              }}
              transition={{
                ...baseTransition,
                delay: delay + i * stagger,
              }}
            >
              {item}
            </motion.span>
          </span>
          {split === "words" && i < items.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </motion.span>
  );
}

export const SlideUpText = React.memo(SlideUpTextInner);
