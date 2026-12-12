"use client";
import { useLang } from "@/lib/i18n-client";
/**
 * WEFORWARD: restyled to the brandbook - square shapes with the 45° cut corner (chamfer) instead of
 * rounded ones: Navy #04042b panel with a hairline edge, Accent Purple #644ff2 icon tiles that turn
 * Lime #d5f476 with a navy glyph on hover/focus, lime tooltip in Loos Wide caps. The magnification
 * motion is the Aceternity source as-is. Icons take their colour from the tile (currentColor).
 *
 * Note: Use position fixed according to your needs
 * Desktop navbar is better positioned at the bottom
 * Mobile navbar is better positioned at bottom right.
 **/

import { cn } from "@/lib/utils";
import { chamfer } from "@/components/brand/design-system";
import { IconLayoutNavbarCollapse } from "@tabler/icons-react";
import {
  AnimatePresence,
  MotionValue,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";

import { useRef, useState } from "react";

// icon tile: brand purple, lime with a navy glyph on hover; square with the brand's cut corner
const TILE = "flex items-center justify-center bg-brand-500 text-white transition-colors duration-200 hover:bg-volt-500 hover:text-ink-950";

// navy panel with a hairline edge, both cut at the top-right corner (two clipped layers, so a border survives the clip)
function Frame({ cut }: { cut: number }) {
  return (
    <>
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-white/15" style={chamfer(cut, "tr")} />
      <span aria-hidden="true" className="absolute inset-px -z-10 bg-ink-950" style={chamfer(cut - 1, "tr")} />
    </>
  );
}

export const FloatingDock = ({
  items,
  desktopClassName,
  mobileClassName,
}: {
  items: { title: string; icon: React.ReactNode; href: string }[];
  desktopClassName?: string;
  mobileClassName?: string;
}) => {
  return (
    <>
      <FloatingDockDesktop items={items} className={desktopClassName} />
      <FloatingDockMobile items={items} className={mobileClassName} />
    </>
  );
};

const FloatingDockMobile = ({
  items,
  className,
}: {
  items: { title: string; icon: React.ReactNode; href: string }[];
  className?: string;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <div className={cn("relative block md:hidden", className)}>
      <AnimatePresence>
        {open && (
          <motion.div
            layoutId="nav"
            className="absolute bottom-full left-[-6px] isolate mb-2 flex flex-col gap-2 p-1.5"
          >
            <Frame cut={10} />{/* navy panel like the desktop dock, so the tiles read on any section */}
            {items.map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                exit={{
                  opacity: 0,
                  y: 10,
                  transition: {
                    delay: idx * 0.05,
                  },
                }}
                transition={{ delay: (items.length - 1 - idx) * 0.05 }}
              >
                <a
                  href={item.href}
                  key={item.title}
                  aria-label={item.title}
                  className={TILE + " h-11 w-11"}
                  style={chamfer(8, "tr")}
                >
                  <div className="h-5 w-5">{item.icon}</div>
                </a>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={useLang() === "ka" ? (open ? "ნავიგაციის დახურვა" : "ნავიგაციის გახსნა") : open ? "Close site navigation" : "Open site navigation"}
        aria-expanded={open}
        className="relative isolate flex h-11 w-11 items-center justify-center text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt-500"
      >
        <Frame cut={10} />
        <IconLayoutNavbarCollapse className={cn("h-5 w-5 transition-transform duration-200", open && "rotate-180")} />
      </button>
    </div>
  );
};

const FloatingDockDesktop = ({
  items,
  className,
}: {
  items: { title: string; icon: React.ReactNode; href: string }[];
  className?: string;
}) => {
  let mouseX = useMotionValue(Infinity);
  return (
    <motion.div
      onMouseMove={(e) => mouseX.set(e.pageX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      className={cn(
        "relative isolate mx-auto hidden h-16 items-end gap-3 px-3 pb-3 md:flex",
        className,
      )}
    >
      <Frame cut={16} />
      {items.map((item) => (
        <IconContainer mouseX={mouseX} key={item.title} {...item} />
      ))}
    </motion.div>
  );
};

function IconContainer({
  mouseX,
  title,
  icon,
  href,
}: {
  mouseX: MotionValue;
  title: string;
  icon: React.ReactNode;
  href: string;
}) {
  let ref = useRef<HTMLDivElement>(null);

  let distance = useTransform(mouseX, (val) => {
    let bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };

    return val - bounds.x - bounds.width / 2;
  });

  let widthTransform = useTransform(distance, [-150, 0, 150], [40, 80, 40]);
  let heightTransform = useTransform(distance, [-150, 0, 150], [40, 80, 40]);

  let widthTransformIcon = useTransform(distance, [-150, 0, 150], [20, 40, 20]);
  let heightTransformIcon = useTransform(
    distance,
    [-150, 0, 150],
    [20, 40, 20],
  );

  let width = useSpring(widthTransform, {
    mass: 0.1,
    stiffness: 150,
    damping: 12,
  });
  let height = useSpring(heightTransform, {
    mass: 0.1,
    stiffness: 150,
    damping: 12,
  });

  let widthIcon = useSpring(widthTransformIcon, {
    mass: 0.1,
    stiffness: 150,
    damping: 12,
  });
  let heightIcon = useSpring(heightTransformIcon, {
    mass: 0.1,
    stiffness: 150,
    damping: 12,
  });

  const [hovered, setHovered] = useState(false);

  return (
    <a
      href={href}
      aria-label={title}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className="group relative block focus-visible:outline-none"
    >
      {/* tooltip sits outside the tile so the tile's cut corner can't clip it */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: 10, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 2, x: "-50%" }}
            aria-hidden="true"
            className="wf-sub pointer-events-none absolute bottom-full left-1/2 mb-2.5 w-fit whitespace-pre bg-volt-500 px-2.5 py-1 text-[10px] font-bold text-ink-950"
            style={chamfer(6, "br")}
          >
            {title}
          </motion.div>
        )}
      </AnimatePresence>
      <motion.div
        ref={ref}
        style={{ width, height, ...chamfer(10, "tr") }}
        className={TILE + " group-focus-visible:bg-volt-500 group-focus-visible:text-ink-950"}
      >
        <motion.div
          style={{ width: widthIcon, height: heightIcon }}
          className="flex items-center justify-center"
        >
          {icon}
        </motion.div>
      </motion.div>
    </a>
  );
}
