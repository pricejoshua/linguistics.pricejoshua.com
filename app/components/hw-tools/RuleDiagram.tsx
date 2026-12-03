import { forwardRef } from 'react';
import {
  layoutRule,
  assembleRule,
  isBlankSlot,
  LINE_HEIGHT,
  FONT_SIZE,
  BRACKET_WIDTH,
  SLOT_PADDING_X,
  PAREN_WIDTH,
  type Rule,
} from '../../utils/hw-tools/ruleLayout';

/** White space around the rule, so it does not sit flush against the frame / paste boundary. */
const MARGIN = 24;

export interface RuleDiagramProps {
  rule: Rule;
  label: string;
}

/** Left/right "(" ")" paths sized to a given vertical span — drawn, not font-rendered, so they scale to any slot height cleanly. */
function parenPaths(leftX: number, rightX: number, top: number, bottom: number): { left: string; right: string } {
  const bow = Math.min((bottom - top) * 0.15, PAREN_WIDTH);
  const midY = (top + bottom) / 2;
  return {
    left: `M ${leftX + PAREN_WIDTH} ${top} Q ${leftX + PAREN_WIDTH - bow} ${midY} ${leftX + PAREN_WIDTH} ${bottom}`,
    right: `M ${rightX - PAREN_WIDTH} ${top} Q ${rightX - PAREN_WIDTH + bow} ${midY} ${rightX - PAREN_WIDTH} ${bottom}`,
  };
}

const RuleDiagram = forwardRef<SVGSVGElement, RuleDiagramProps>(function RuleDiagram({ rule, label }, ref) {
  const layout = layoutRule(assembleRule(rule));
  const contentWidth = Math.max(layout.width, 40);
  const width = contentWidth + MARGIN * 2;
  const height = layout.height + MARGIN * 2;

  return (
    <svg
      ref={ref}
      viewBox={`${-MARGIN} ${-MARGIN} ${width} ${height}`}
      width={width}
      height={height}
      role="img"
      aria-label={label}
      // Presentation attribute, not a class — see the same note in
      // LinkedFeatureTrees.tsx. It has to survive XMLSerializer so the
      // on-screen preview and the exported file use identical ink.
      color="#14131a"
    >
      {/* Charis SIL on screen (loaded in root.tsx), Times New Roman as the
          fallback the rasterized PNG / Word-inserted SVG actually sees —
          rasterization (svgExport's svgToPngBlob loads the serialized SVG via
          `new Image()`) runs in an isolated context that cannot fetch external
          web fonts, so only locally-installed fonts affect the export. The
          per-slot layout math in ruleLayout.ts assumes a fixed CHAR_WIDTH;
          with a proportional face that is now an approximation, deliberately
          kept generous so bracket walls never clip their contents. */}
      <g fill="currentColor" fontFamily='"Charis SIL", "Times New Roman", serif' fontSize={FONT_SIZE} textAnchor="middle">
        {layout.slots.map((slot, i) => {
          const centerX = slot.x + slot.width / 2;

          if (slot.kind === 'text') {
            const parens = slot.optional ? parenPaths(slot.x, slot.x + slot.width, layout.midY - FONT_SIZE / 2, layout.midY + FONT_SIZE / 2) : null;
            // The environment blank: one continuous underline sitting on the
            // text baseline, not a run of "_" glyphs (which render as a
            // dotted-looking, font-dependent seam).
            const blankRule = isBlankSlot(slot.value) ? (
              <line
                x1={slot.x + SLOT_PADDING_X}
                x2={slot.x + slot.width - SLOT_PADDING_X}
                y1={layout.midY + FONT_SIZE / 3}
                y2={layout.midY + FONT_SIZE / 3}
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
              />
            ) : null;
            return (
              <g key={i}>
                {parens && <path d={parens.left} fill="none" stroke="currentColor" strokeWidth={1.5} />}
                {parens && <path d={parens.right} fill="none" stroke="currentColor" strokeWidth={1.5} />}
                {blankRule ?? (
                  <text x={centerX} y={layout.midY + FONT_SIZE / 3}>
                    {slot.value}
                  </text>
                )}
              </g>
            );
          }

          const visibleValues = slot.values.filter((v) => v.trim() !== '');
          const stackHeight = visibleValues.length * LINE_HEIGHT;
          const top = layout.midY - stackHeight / 2;
          const bottom = layout.midY + stackHeight / 2;
          const bracketWidth = slot.contentWidth + SLOT_PADDING_X * 2 + BRACKET_WIDTH * 2;
          const bracketLeftX = slot.x + (slot.width - bracketWidth) / 2;
          const bracketRightX = bracketLeftX + bracketWidth;
          const parens = slot.optional ? parenPaths(slot.x, slot.x + slot.width, top, bottom) : null;

          return (
            <g key={i}>
              {slot.symbol && (
                <text x={centerX} y={layout.symbolBaselineY}>
                  {slot.symbol}
                </text>
              )}
              <path
                d={`M ${bracketLeftX + BRACKET_WIDTH} ${top} L ${bracketLeftX} ${top} L ${bracketLeftX} ${bottom} L ${bracketLeftX + BRACKET_WIDTH} ${bottom}`}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
              />
              <path
                d={`M ${bracketRightX - BRACKET_WIDTH} ${top} L ${bracketRightX} ${top} L ${bracketRightX} ${bottom} L ${bracketRightX - BRACKET_WIDTH} ${bottom}`}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
              />
              {visibleValues.map((v, j) => (
                <text key={j} x={centerX} y={top + (j + 1) * LINE_HEIGHT - LINE_HEIGHT / 3}>
                  {v}
                </text>
              ))}
              {parens && <path d={parens.left} fill="none" stroke="currentColor" strokeWidth={1.5} />}
              {parens && <path d={parens.right} fill="none" stroke="currentColor" strokeWidth={1.5} />}
            </g>
          );
        })}
      </g>
    </svg>
  );
});

export default RuleDiagram;
