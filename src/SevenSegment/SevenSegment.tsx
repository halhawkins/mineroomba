import React from 'react';

// Default sprite sheet URL (adjust path if needed)
import DEFAULT_SHEET_URL from '../assets/Seven_segment_display.png';

// Sprite sheet configuration
const SheetConfig = {
  COLUMNS: 4,
  ROWS: 4,
  WIDTH: 2460,
  HEIGHT: 3068,
} as const;

// Derived cell dimensions (in the source sprite)
const SOURCE_CELL_WIDTH = SheetConfig.WIDTH / SheetConfig.COLUMNS;  // 615
const SOURCE_CELL_HEIGHT = SheetConfig.HEIGHT / SheetConfig.ROWS;   // 767

// Characters in the sheet, row-major order
const SPRITE_CHARS = [
  '0','1','2','3',
  '4','5','6','7',
  '8','9','A','b',
  'C','d','E','F',
] as const;

type SpriteChar = typeof SPRITE_CHARS[number];

interface SevenSegmentDisplayProps {
  /**
   * String of characters to display. Supported chars: 0-9, A, b, C, d, E, F.
   */
  value: string;
  /**
   * Optional override for the sprite sheet URL.
   */
  sheetUrl?: string;
  /**
   * Desired display width (in px) for each character cell. Defaults to the sprite's cell width.
   */
  width?: number;
  /**
   * Desired display height (in px) for each character cell. Defaults to the sprite's cell height.
   */
  height?: number;
}

const SevenSegmentDisplay: React.FC<SevenSegmentDisplayProps> = ({
  value,
  sheetUrl = DEFAULT_SHEET_URL,
  width,
  height,
}) => {
  // Final display dimensions
  const displayWidth = width ?? SOURCE_CELL_WIDTH;
  const displayHeight = height ?? SOURCE_CELL_HEIGHT;

  // When scaling up/down, background-size must be scaled so each tile maps correctly
  const backgroundSize = `${SheetConfig.COLUMNS * displayWidth}px ${SheetConfig.ROWS * displayHeight}px`;

  return (
    <div style={{ display: 'inline-flex', lineHeight: 0 }}>
      {value.split('').map((char, i) => {
        const idx = SPRITE_CHARS.indexOf(char as SpriteChar);
        if (idx === -1) {
          console.warn(`Unsupported character "${char}" for seven-segment sprite.`);
          return (
            <span
              key={i}
              style={{
                width: displayWidth,
                height: displayHeight,
                display: 'inline-block',
              }}
            />
          );
        }

        const col = idx % SheetConfig.COLUMNS;
        const row = Math.floor(idx / SheetConfig.COLUMNS);
        const backgroundPosition = `-${col * displayWidth}px -${row * displayHeight}px`;

        return (
          <span
            key={i}
            style={{
              width: displayWidth,
              height: displayHeight,
              backgroundImage: `url(${sheetUrl})`,
              backgroundPosition,
              backgroundRepeat: 'no-repeat',
              backgroundSize,
              display: 'inline-block',
            }}
          />
        );
      })}
    </div>
  );
};

export default SevenSegmentDisplay;
