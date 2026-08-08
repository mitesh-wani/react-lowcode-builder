import { DropIntent } from '../../schema/types';

export interface DropTargetBox {
  id: string;
  canHaveChildren: boolean;
  rect: DOMRect;
}

export function resolveDropIntent(clientX: number, clientY: number, boxes: DropTargetBox[]): DropIntent | undefined {
  const hits = boxes.filter((box) => pointInRect(clientX, clientY, box.rect)).sort((a, b) => area(a.rect) - area(b.rect));
  const target = hits[0];
  if (!target) return undefined;

  const localY = clientY - target.rect.top;
  const upper = target.rect.height * 0.28;
  const lower = target.rect.height * 0.72;

  if (target.canHaveChildren && localY >= upper && localY <= lower) {
    return { targetId: target.id, position: 'inside' };
  }
  return { targetId: target.id, position: localY < target.rect.height / 2 ? 'before' : 'after' };
}

function pointInRect(x: number, y: number, rect: DOMRect) {
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

function area(rect: DOMRect) {
  return rect.width * rect.height;
}
