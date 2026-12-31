import { getTimeline } from '../../../../lib/content/public-content';
import { readInteger, readLocale } from '../../../../lib/http/query';
import { respondPublic } from '../../../../lib/http/respond';
import * as TIMELINE_CONSTANTS from '../../../../lib/timeline/constants/timeline';

export function GET(request: Request): Promise<Response> {
  return respondPublic(async () =>
    getTimeline(
      readLocale(request),
      readInteger(request, 'limit', {
        fallback: TIMELINE_CONSTANTS.TIMELINE_PAGE_SIZE,
        min: 1,
        max: TIMELINE_CONSTANTS.MAX_PAGE_SIZE,
      }),
      readInteger(request, 'offset', {
        fallback: TIMELINE_CONSTANTS.FIRST_PAGE_OFFSET,
        min: TIMELINE_CONSTANTS.FIRST_PAGE_OFFSET,
        max: TIMELINE_CONSTANTS.MAX_OFFSET,
      }),
    ),
  );
}
